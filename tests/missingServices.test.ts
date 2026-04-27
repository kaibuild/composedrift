import { describe, expect, it } from "vitest";
import { detectMissingServices } from "../src/rules/missingServices.js";
import type { ComposeState, RuntimeState } from "../src/types.js";

describe("detectMissingServices", () => {
  it("raises high severity for missing critical services", () => {
    const compose: ComposeState = {
      filePath: "docker-compose.yml",
      serviceNames: ["redis"],
      services: [{ name: "redis", image: "redis:7", ports: [], volumes: [] }],
      volumes: []
    };
    const runtime: RuntimeState = { containers: [], volumes: [] };

    const findings = detectMissingServices(compose, runtime);

    expect(findings[0]?.severity).toBe("high");
    expect(findings[0]?.service).toBe("redis");
  });
});
