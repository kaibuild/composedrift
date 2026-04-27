import type { ComposeState, Finding, RuntimeState } from "../types.js";
import { findComposeService, getRuntimeServiceName, isBroadHost, isLocalHost, isRiskyPort } from "./utils.js";

export function detectUnexpectedExposure(compose: ComposeState, runtime: RuntimeState): Finding[] {
  const findings: Finding[] = [];

  for (const container of runtime.containers) {
    const serviceName = getRuntimeServiceName(container, compose);
    const service = findComposeService(compose, serviceName);

    for (const port of container.ports.filter((runtimePort) => isBroadHost(runtimePort.hostIp))) {
      const declaredPorts = service?.ports.filter((composePort) => {
        return composePort.target === port.containerPort && composePort.protocol === port.protocol;
      }) ?? [];

      const expectedBroad = declaredPorts.some((composePort) => !composePort.hostIp || !isLocalHost(composePort.hostIp));
      if (service && expectedBroad) {
        continue;
      }

      findings.push({
        ruleId: "unexpected-exposure",
        severity: isRiskyPort(port) ? "high" : "medium",
        service: service?.name,
        container: container.name,
        title: `Unexpected broad port exposure on ${container.name}`,
        description: "Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.",
        evidence: {
          service: service?.name,
          container: container.name,
          runtimePort: port,
          composePorts: declaredPorts
        },
        recommendation: "Review whether this service should be reachable beyond localhost or a private network."
      });
    }
  }

  return findings;
}
