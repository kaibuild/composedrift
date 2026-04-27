import { describe, expect, it } from "vitest";
import { detectImageDrift } from "../src/rules/imageDrift.js";
import type { ComposeState, RuntimeState } from "../src/types.js";

describe("detectImageDrift", () => {
  it("detects runtime tag drift", () => {
    const compose: ComposeState = {
      filePath: "docker-compose.yml",
      serviceNames: ["web"],
      services: [{ name: "web", image: "nginx:1.25", ports: [], volumes: [] }],
      volumes: []
    };
    const runtime: RuntimeState = {
      containers: [{
        name: "stack-web-1",
        serviceName: "web",
        image: "nginx:latest",
        repoDigests: [],
        labels: { "com.docker.compose.service": "web" },
        ports: [],
        mounts: []
      }],
      volumes: []
    };

    const findings = detectImageDrift(compose, runtime);

    expect(findings).toHaveLength(1);
    expect(findings[0]?.title).toContain("tag differs");
  });
});
