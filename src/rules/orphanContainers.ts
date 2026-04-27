import type { ComposeState, Finding, RuntimeState } from "../types.js";
import { getRuntimeServiceName, hasPublicPorts, hasRiskyPorts } from "./utils.js";

export function detectOrphanContainers(compose: ComposeState, runtime: RuntimeState): Finding[] {
  return runtime.containers.flatMap((container) => {
    const serviceName = getRuntimeServiceName(container, compose);
    if (serviceName) {
      return [];
    }

    const severity = hasPublicPorts(container) || hasRiskyPorts(container) ? "high" : "medium";
    return [{
      ruleId: "orphan-containers",
      severity,
      container: container.name,
      title: `Running container is not declared in Compose: ${container.name}`,
      description: "A running container appears in the exported Docker runtime state, but no matching service exists in the Compose file.",
      evidence: {
        container: container.name,
        image: container.image,
        ports: container.ports,
        labels: container.labels
      },
      recommendation: "Confirm whether this container should be added to the Compose file, stopped, or intentionally documented as outside this stack."
    } satisfies Finding];
  });
}
