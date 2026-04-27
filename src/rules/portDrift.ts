import type { ComposePort, ComposeState, Finding, RuntimePort, RuntimeState } from "../types.js";
import { buildServiceContainerMap, isBroadHost, isLocalHost, isRiskyPort } from "./utils.js";

export function detectPortDrift(compose: ComposeState, runtime: RuntimeState): Finding[] {
  const serviceContainers = buildServiceContainerMap(compose, runtime.containers);
  const findings: Finding[] = [];

  for (const service of compose.services) {
    const containers = serviceContainers.get(service.name) ?? [];
    for (const container of containers) {
      for (const runtimePort of container.ports) {
        const matchingComposePorts = service.ports.filter((composePort) => sameTarget(composePort, runtimePort));
        if (matchingComposePorts.length === 0) {
          findings.push({
            ruleId: "port-drift",
            severity: isRiskyPort(runtimePort) ? "high" : "medium",
            service: service.name,
            container: container.name,
            title: `Runtime publishes undeclared port for ${service.name}`,
            description: "Docker runtime publishes a port that is not declared for this service in the Compose file.",
            evidence: {
              service: service.name,
              runtimePort,
              composePorts: service.ports
            },
            recommendation: "Either remove the runtime port exposure or declare the intended port mapping in Compose."
          });
          continue;
        }

        if (matchingComposePorts.some((port) => port.published) && !matchingComposePorts.some((port) => port.published === runtimePort.hostPort)) {
          findings.push({
            ruleId: "port-drift",
            severity: isRiskyPort(runtimePort) ? "high" : "medium",
            service: service.name,
            container: container.name,
            title: `Runtime port mapping differs for ${service.name}`,
            description: "The runtime host port differs from the published port declared in Compose.",
            evidence: {
              service: service.name,
              runtimePort,
              composePorts: matchingComposePorts
            },
            recommendation: "Recreate the container from the Compose file or update Compose if the runtime mapping is intentional."
          });
        }

        if (matchingComposePorts.some((port) => isLocalHost(port.hostIp)) && isBroadHost(runtimePort.hostIp)) {
          findings.push({
            ruleId: "port-drift",
            severity: "high",
            service: service.name,
            container: container.name,
            title: `Runtime exposes ${service.name} more broadly than Compose`,
            description: "Compose suggests a localhost-only port binding, but Docker runtime shows a broad host binding.",
            evidence: {
              service: service.name,
              runtimePort,
              composePorts: matchingComposePorts
            },
            recommendation: "Recreate the container with the localhost binding, or intentionally update Compose after reviewing exposure."
          });
        }

        if (isRiskyPort(runtimePort) && isBroadHost(runtimePort.hostIp)) {
          findings.push({
            ruleId: "port-drift",
            severity: "high",
            service: service.name,
            container: container.name,
            title: `Risky service/admin port is broadly published for ${service.name}`,
            description: "A database or admin-style port appears published on a broad host binding at runtime.",
            evidence: {
              service: service.name,
              runtimePort
            },
            recommendation: "Review whether this port should be public. Prefer localhost-only, private network, VPN, or reverse proxy exposure where appropriate."
          });
        }
      }
    }
  }

  return findings;
}

function sameTarget(composePort: ComposePort, runtimePort: RuntimePort): boolean {
  return composePort.target === runtimePort.containerPort && composePort.protocol === runtimePort.protocol;
}
