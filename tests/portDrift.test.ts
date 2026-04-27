import { describe, expect, it } from "vitest";
import { detectPortDrift } from "../src/rules/portDrift.js";
import type { ComposeState, RuntimeState } from "../src/types.js";

describe("detectPortDrift", () => {
  it("detects changed published ports and broader exposure", () => {
    const compose: ComposeState = {
      filePath: "docker-compose.yml",
      serviceNames: ["web"],
      services: [{
        name: "web",
        image: "nginx:1.25",
        ports: [{ hostIp: "127.0.0.1", published: "8080", target: "80", protocol: "tcp", raw: "127.0.0.1:8080:80" }],
        volumes: []
      }],
      volumes: []
    };
    const runtime: RuntimeState = {
      containers: [{
        name: "stack-web-1",
        serviceName: "web",
        image: "nginx:1.25",
        repoDigests: [],
        labels: { "com.docker.compose.service": "web" },
        ports: [{ hostIp: "0.0.0.0", hostPort: "8081", containerPort: "80", protocol: "tcp" }],
        mounts: []
      }],
      volumes: []
    };

    const findings = detectPortDrift(compose, runtime);

    expect(findings.some((finding) => finding.title.includes("differs"))).toBe(true);
    expect(findings.some((finding) => finding.title.includes("more broadly"))).toBe(true);
  });
});
