import type { ComposeState, Finding, RuntimeState } from "../types.js";
import { buildServiceContainerMap, parseImageRef } from "./utils.js";

export function detectImageDrift(compose: ComposeState, runtime: RuntimeState): Finding[] {
  const serviceContainers = buildServiceContainerMap(compose, runtime.containers);
  const findings: Finding[] = [];

  for (const service of compose.services) {
    const composeImage = parseImageRef(service.image);
    if (!composeImage) {
      continue;
    }

    const containers = serviceContainers.get(service.name) ?? [];
    for (const container of containers) {
      const runtimeImage = parseImageRef(container.image);
      if (!runtimeImage) {
        continue;
      }

      if (composeImage.repository !== runtimeImage.repository) {
        findings.push({
          ruleId: "image-drift",
          severity: "medium",
          service: service.name,
          container: container.name,
          title: `Runtime image repository differs for ${service.name}`,
          description: "The running container image repository differs from the image declared in Compose.",
          evidence: {
            composeImage: service.image,
            runtimeImage: container.image
          },
          recommendation: "Recreate the service from Compose or update Compose if the new image repository is intentional."
        });
        continue;
      }

      const composeTag = composeImage.tag ?? "latest";
      const runtimeTag = runtimeImage.tag ?? "latest";
      if (composeTag !== runtimeTag) {
        findings.push({
          ruleId: "image-drift",
          severity: "medium",
          service: service.name,
          container: container.name,
          title: `Runtime image tag differs for ${service.name}`,
          description: "The running container image tag differs from the tag declared in Compose.",
          evidence: {
            composeImage: service.image,
            runtimeImage: container.image,
            composeTag,
            runtimeTag
          },
          recommendation: "Pin the intended tag in Compose and recreate the service, or update Compose to match the intended runtime image."
        });
      }

      const runtimeDigest = runtimeImage.digest ?? firstDigest(container.repoDigests);
      if (composeImage.digest && runtimeDigest && composeImage.digest !== runtimeDigest) {
        findings.push({
          ruleId: "image-drift",
          severity: "high",
          service: service.name,
          container: container.name,
          title: `Runtime image digest differs for ${service.name}`,
          description: "Compose pins an image digest, but the runtime image digest does not match.",
          evidence: {
            composeImage: service.image,
            runtimeImage: container.image,
            composeDigest: composeImage.digest,
            runtimeDigest
          },
          recommendation: "Recreate the container from the pinned Compose image or verify whether the runtime image was changed intentionally."
        });
      }
    }
  }

  return findings;
}

function firstDigest(repoDigests: string[]): string | undefined {
  const digestRef = repoDigests.find((value) => value.includes("@"));
  return digestRef?.split("@", 2)[1];
}
