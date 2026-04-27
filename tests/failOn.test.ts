import { describe, expect, it } from "vitest";
import { shouldFail } from "../src/index.js";
import type { Finding } from "../src/types.js";

describe("shouldFail", () => {
  const mediumFinding: Finding = {
    ruleId: "missing-services",
    severity: "medium",
    title: "Medium finding",
    description: "Example",
    evidence: {},
    recommendation: "Review"
  };

  it("does not fail on none", () => {
    expect(shouldFail([mediumFinding], "none")).toBe(false);
  });

  it("fails on medium threshold for medium findings", () => {
    expect(shouldFail([mediumFinding], "medium")).toBe(true);
  });

  it("does not fail on high threshold for medium findings", () => {
    expect(shouldFail([mediumFinding], "high")).toBe(false);
  });
});
