import { describe, expect, it } from "vitest";
import { detectRestartPolicyDrift } from "../src/rules/restartPolicyDrift.js";
import type { ComposeState, RuntimeState } from "../src/types.js";

describe("detectRestartPolicyDrift", () => {
  it("detects restart policy drift", () => {
    const compose: ComposeState = {
      filePath: "docker-compose.yml",
      serviceNames: ["web"],
      services: [{ name: "web", image: "nginx:1.25", restart: "unless-stopped", ports: [], volumes: [] }],
      volumes: []
    };
    const runtime: RuntimeState = {
      containers: [{
        name: "stack-web-1",
        serviceName: "web",
        image: "nginx:1.25",
        repoDigests: [],
        labels: { "com.docker.compose.service": "web" },
        ports: [],
        mounts: [],
        restartPolicy: "always"
      }],
      volumes: []
    };

    const findings = detectRestartPolicyDrift(compose, runtime);

    expect(findings[0]?.ruleId).toBe("restart-policy-drift");
  });
});
