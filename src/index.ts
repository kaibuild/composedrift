import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { parseComposeFile } from "./parser.js";
import { parseDockerInspectFile, mergeRuntimeContainers } from "./runtime/dockerInspect.js";
import { parseDockerPsFile } from "./runtime/dockerPs.js";
import { parseDockerVolumesFile } from "./runtime/dockerVolumes.js";
import { detectImageDrift } from "./rules/imageDrift.js";
import { detectMissingServices } from "./rules/missingServices.js";
import { detectOrphanContainers } from "./rules/orphanContainers.js";
import { detectOrphanVolumes } from "./rules/orphanVolumes.js";
import { detectPortDrift } from "./rules/portDrift.js";
import { detectRestartPolicyDrift } from "./rules/restartPolicyDrift.js";
import { detectUnexpectedExposure } from "./rules/unexpectedExposure.js";
import { getRuntimeServiceName } from "./rules/utils.js";
import type { ComposeService, Finding, RuntimeContainer, RuntimeState, RuntimeVolume, ScanOptions, ScanResult, Severity } from "./types.js";

export type OutputFormat = "markdown" | "json";
export type FailOn = Severity | "none";

const severityRank: Record<Severity, number> = {
  high: 3,
  medium: 2,
  low: 1
};

export async function runScan(options: ScanOptions): Promise<ScanResult> {
  const compose = await parseComposeFile(options.composeFile);
  const psContainers = await parseDockerPsFile(options.dockerPsFile);
  const inspectContainers = await parseDockerInspectFile(options.dockerInspectFile);
  const volumes = await parseDockerVolumesFile(options.dockerVolumesFile);
  const containers = mergeRuntimeContainers(inspectContainers, psContainers).map((container) => ({
    ...container,
    serviceName: getRuntimeServiceName(container, compose) ?? container.serviceName
  }));
  const runtime: RuntimeState = { containers, volumes };

  const findings = [
    ...detectOrphanContainers(compose, runtime),
    ...detectMissingServices(compose, runtime),
    ...detectPortDrift(compose, runtime),
    ...detectImageDrift(compose, runtime),
    ...detectRestartPolicyDrift(compose, runtime),
    ...detectOrphanVolumes(compose, runtime),
    ...detectUnexpectedExposure(compose, runtime)
  ];

  return {
    tool: "ComposeDrift",
    version: getPackageVersion(),
    generatedAt: new Date().toISOString(),
    inputs: {
      composeFile: options.composeFile,
      dockerPsFile: options.dockerPsFile,
      dockerInspectFile: options.dockerInspectFile,
      dockerVolumesFile: options.dockerVolumesFile
    },
    summary: {
      composeServices: compose.services.length,
      runtimeContainers: runtime.containers.length,
      orphanContainers: countRule(findings, "orphan-containers"),
      missingServices: countRule(findings, "missing-services"),
      portDrift: countRule(findings, "port-drift"),
      imageDrift: countRule(findings, "image-drift"),
      restartPolicyDrift: countRule(findings, "restart-policy-drift"),
      orphanVolumes: countRule(findings, "orphan-volumes"),
      unexpectedExposure: countRule(findings, "unexpected-exposure"),
      high: countSeverity(findings, "high"),
      medium: countSeverity(findings, "medium"),
      low: countSeverity(findings, "low")
    },
    composeServices: compose.services.map(stripComposeRaw),
    runtimeContainers: runtime.containers.map(stripContainerRaw),
    volumes: runtime.volumes.map(stripVolumeRaw),
    findings
  };
}

export function shouldFail(findings: Finding[], failOn: FailOn): boolean {
  if (failOn === "none") {
    return false;
  }

  const threshold = severityRank[failOn];
  return findings.some((finding) => severityRank[finding.severity] >= threshold);
}

export function getPackageVersion(): string {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(currentDir, "..", "package.json"),
    join(currentDir, "..", "..", "package.json")
  ];

  for (const candidate of candidates) {
    try {
      const packageJson = JSON.parse(readFileSync(candidate, "utf8")) as { version?: string };
      if (packageJson.version) {
        return packageJson.version;
      }
    } catch {
      // Try the next candidate; this supports both src and dist execution.
    }
  }

  return "0.1.0";
}

function countRule(findings: Finding[], ruleId: string): number {
  return findings.filter((finding) => finding.ruleId === ruleId).length;
}

function countSeverity(findings: Finding[], severity: Severity): number {
  return findings.filter((finding) => finding.severity === severity).length;
}

function stripComposeRaw(service: ComposeService): ComposeService {
  const { raw, ...rest } = service;
  return rest;
}

function stripContainerRaw(container: RuntimeContainer): RuntimeContainer {
  const { raw, ...rest } = container;
  return rest;
}

function stripVolumeRaw(volume: RuntimeVolume): RuntimeVolume {
  const { raw, ...rest } = volume;
  return rest;
}
