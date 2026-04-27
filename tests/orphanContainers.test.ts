import { describe, expect, it } from "vitest";
import { detectOrphanContainers } from "../src/rules/orphanContainers.js";
import type { ComposeState, RuntimeState } from "../src/types.js";

describe("detectOrphanContainers", () => {
  it("detects running containers outside Compose", () => {
    const compose: ComposeState = {
      filePath: "docker-compose.yml",
      serviceNames: ["web"],
      services: [{ name: "web", image: "nginx:1.25", ports: [], volumes: [] }],
      volumes: []
    };
    const runtime: RuntimeState = {
      containers: [{
        name: "adminer",
        image: "adminer:latest",
        repoDigests: [],
        labels: {},
        ports: [{ hostIp: "0.0.0.0", hostPort: "8080", containerPort: "8080", protocol: "tcp" }],
        mounts: []
      }],
      volumes: []
    };

    const findings = detectOrphanContainers(compose, runtime);

    expect(findings).toHaveLength(1);
    expect(findings[0]?.severity).toBe("high");
  });
});
