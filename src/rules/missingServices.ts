import type { ComposeState, Finding, RuntimeState } from "../types.js";
import { buildServiceContainerMap, isCriticalService } from "./utils.js";

export function detectMissingServices(compose: ComposeState, runtime: RuntimeState): Finding[] {
  const serviceContainers = buildServiceContainerMap(compose, runtime.containers);

  return compose.services.flatMap((service) => {
    const containers = serviceContainers.get(service.name) ?? [];
    if (containers.length > 0) {
      return [];
    }

    return [{
      ruleId: "missing-services",
      severity: isCriticalService(service) ? "high" : "medium",
      service: service.name,
      title: `Compose service is not running: ${service.name}`,
      description: "A service exists in docker-compose.yml, but no matching running container was found in the exported runtime state.",
      evidence: {
        service: service.name,
        image: service.image
      },
      recommendation: "Check whether the service is intentionally stopped. If not, start the stack or inspect recent deployment/runtime failures."
    } satisfies Finding];
  });
}
