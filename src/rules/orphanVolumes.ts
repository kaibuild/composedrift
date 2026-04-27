import type { ComposeState, Finding, RuntimeState } from "../types.js";
import { getRuntimeServiceName, isImportantVolume, volumeMatchesComposeName } from "./utils.js";

export function detectOrphanVolumes(compose: ComposeState, runtime: RuntimeState): Finding[] {
  const findings: Finding[] = [];
  const mountedVolumeNames = new Set(
    runtime.containers
      .flatMap((container) => container.mounts)
      .filter((mount) => mount.type === "volume" && mount.name)
      .map((mount) => mount.name as string)
  );

  for (const volume of runtime.volumes) {
    const declared = compose.volumes.some((composeName) => volumeMatchesComposeName(volume.name, composeName));
    const mounted = mountedVolumeNames.has(volume.name);
    const severity = isImportantVolume(volume.name) ? "high" : "medium";

    if (!declared) {
      findings.push({
        ruleId: "orphan-volumes",
        severity,
        title: `Runtime volume is not declared in Compose: ${volume.name}`,
        description: "A Docker volume exists in runtime state, but it is not referenced by the Compose file.",
        evidence: {
          volume: volume.name,
          driver: volume.driver,
          composeVolumes: compose.volumes
        },
        recommendation: "Review the volume before deleting anything. If it is still needed, add it to Compose or document it as external."
      });
    }

    if (!mounted) {
      findings.push({
        ruleId: "orphan-volumes",
        severity,
        title: `Runtime volume is not mounted by a running container: ${volume.name}`,
        description: "A Docker volume exists but does not appear in the mounts of any running container in docker inspect output.",
        evidence: {
          volume: volume.name,
          driver: volume.driver
        },
        recommendation: "Treat this as a cleanup candidate only after backing up and confirming no stopped container still needs it."
      });
    }
  }

  for (const container of runtime.containers) {
    const serviceName = getRuntimeServiceName(container, compose);
    if (serviceName) {
      continue;
    }

    for (const mount of container.mounts) {
      if (mount.type !== "volume" || !mount.name) {
        continue;
      }

      findings.push({
        ruleId: "orphan-volumes",
        severity: isImportantVolume(mount.name) ? "high" : "medium",
        container: container.name,
        title: `Named volume is mounted by a non-Compose container: ${mount.name}`,
        description: "A named Docker volume is used by a runtime container that does not map to any Compose service.",
        evidence: {
          container: container.name,
          volume: mount.name,
          destination: mount.destination
        },
        recommendation: "Confirm whether the container should be managed by Compose before changing or removing the volume."
      });
    }
  }

  return findings;
}
