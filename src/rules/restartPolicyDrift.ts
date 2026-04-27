import type { ComposeState, Finding, RuntimeState } from "../types.js";
import { buildServiceContainerMap } from "./utils.js";

export function detectRestartPolicyDrift(compose: ComposeState, runtime: RuntimeState): Finding[] {
  const serviceContainers = buildServiceContainerMap(compose, runtime.containers);
  const findings: Finding[] = [];

  for (const service of compose.services) {
    const expected = normalizeRestart(service.restart);
    const containers = serviceContainers.get(service.name) ?? [];

    for (const container of containers) {
      const actual = normalizeRestart(container.restartPolicy);

      if (expected && expected !== actual) {
        findings.push({
          ruleId: "restart-policy-drift",
          severity: "medium",
          service: service.name,
          container: container.name,
          title: `Runtime restart policy differs for ${service.name}`,
          description: "Compose declares a restart policy, but Docker runtime reports a different policy.",
          evidence: {
            composeRestart: expected,
            runtimeRestart: actual ?? "no"
          },
          recommendation: "Recreate the container from Compose or update the Compose restart policy if the runtime behavior is intentional."
        });
      }

      if (!expected && actual === "always") {
        findings.push({
          ruleId: "restart-policy-drift",
          severity: "medium",
          service: service.name,
          container: container.name,
          title: `Runtime restart policy is always for ${service.name}`,
          description: "Docker runtime reports restart policy 'always', but Compose does not declare that policy.",
          evidence: {
            composeRestart: expected ?? "not declared",
            runtimeRestart: actual
          },
          recommendation: "Declare the intended restart policy in Compose or update the running container to match the source of truth."
        });
      }
    }
  }

  return findings;
}

function normalizeRestart(value: string | undefined): string | undefined {
  if (!value || value === "no") {
    return undefined;
  }

  return value;
}
