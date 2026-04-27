import { describe, expect, it } from "vitest";
import { detectOrphanVolumes } from "../src/rules/orphanVolumes.js";
import type { ComposeState, RuntimeState } from "../src/types.js";

describe("detectOrphanVolumes", () => {
  it("detects undeclared and unmounted volumes", () => {
    const compose: ComposeState = {
      filePath: "docker-compose.yml",
      serviceNames: ["web"],
      services: [{ name: "web", image: "nginx:1.25", ports: [], volumes: [] }],
      volumes: ["web-data"]
    };
    const runtime: RuntimeState = {
      containers: [{
        name: "stack-web-1",
        serviceName: "web",
        image: "nginx:1.25",
        repoDigests: [],
        labels: { "com.docker.compose.service": "web" },
        ports: [],
        mounts: [{ type: "volume", name: "web-data", destination: "/data" }]
      }],
      volumes: [
        { name: "web-data", labels: {} },
        { name: "old-postgres-data", labels: {} }
      ]
    };

    const findings = detectOrphanVolumes(compose, runtime);

    expect(findings.some((finding) => finding.title.includes("not declared"))).toBe(true);
    expect(findings.some((finding) => finding.title.includes("not mounted"))).toBe(true);
    expect(findings.some((finding) => finding.severity === "high")).toBe(true);
  });
});
