import { describe, expect, it } from "vitest";
import { renderJsonReport } from "../src/report/json.js";
import type { ScanResult } from "../src/types.js";

describe("renderJsonReport", () => {
  it("renders JSON report fields", () => {
    const report: ScanResult = {
      tool: "ComposeDrift",
      version: "0.1.0",
      generatedAt: "2026-04-28T00:00:00.000Z",
      inputs: {
        composeFile: "docker-compose.yml",
        dockerPsFile: "docker-ps.jsonl",
        dockerInspectFile: "docker-inspect.json",
        dockerVolumesFile: "docker-volumes.jsonl"
      },
      summary: {
        composeServices: 1,
        runtimeContainers: 1,
        orphanContainers: 0,
        missingServices: 0,
        portDrift: 0,
        imageDrift: 0,
        restartPolicyDrift: 0,
        orphanVolumes: 0,
        unexpectedExposure: 0,
        high: 0,
        medium: 0,
        low: 0
      },
      composeServices: [],
      runtimeContainers: [],
      volumes: [],
      findings: []
    };

    const parsed = JSON.parse(renderJsonReport(report));

    expect(parsed.tool).toBe("ComposeDrift");
    expect(parsed.summary.composeServices).toBe(1);
  });
});
