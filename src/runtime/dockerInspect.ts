import { readFile } from "node:fs/promises";
import type { RuntimeContainer, RuntimeMount, RuntimePort } from "../types.js";
import { parseDockerLabels, parseDockerPsPorts } from "./dockerPs.js";

type UnknownRecord = Record<string, unknown>;

export async function parseDockerInspectFile(filePath: string): Promise<RuntimeContainer[]> {
  const contents = await readFile(filePath, "utf8");
  return parseDockerInspect(contents);
}

export function parseDockerInspect(contents: string): RuntimeContainer[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid docker inspect JSON: ${message}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error("docker inspect JSON must be an array.");
  }

  return parsed.map((record) => inspectRecordToContainer(record as UnknownRecord));
}

export function inspectRecordToContainer(record: UnknownRecord): RuntimeContainer {
  const config = asRecord(record.Config) ?? {};
  const hostConfig = asRecord(record.HostConfig) ?? {};
  const restartPolicy = asRecord(hostConfig.RestartPolicy);
  const networkSettings = asRecord(record.NetworkSettings) ?? {};
  const labels = parseDockerLabels(config.Labels);
  const name = normalizeContainerName(asString(record.Name) ?? asString(config.Hostname) ?? asString(record.Id) ?? "unknown");

  return {
    id: asString(record.Id),
    name,
    serviceName: labels["com.docker.compose.service"] || inferServiceFromName(name),
    projectName: labels["com.docker.compose.project"],
    image: asString(config.Image),
    imageId: asString(record.Image),
    repoDigests: asStringArray(record.RepoDigests),
    labels,
    ports: parseInspectPorts(networkSettings.Ports).concat(parseDockerPsPorts(asString(record.Ports))),
    mounts: parseInspectMounts(record.Mounts),
    restartPolicy: normalizeRestartPolicy(asString(restartPolicy?.Name)),
    raw: record
  };
}

export function parseInspectPorts(value: unknown): RuntimePort[] {
  const portsObject = asRecord(value);
  if (!portsObject) {
    return [];
  }

  const ports: RuntimePort[] = [];
  for (const [containerPortProtocol, bindings] of Object.entries(portsObject)) {
    if (!Array.isArray(bindings)) {
      continue;
    }

    const [containerPort, protocol = "tcp"] = containerPortProtocol.split("/");
    for (const binding of bindings) {
      const bindingObject = asRecord(binding);
      const hostPort = asString(bindingObject?.HostPort);
      if (!hostPort) {
        continue;
      }

      ports.push({
        hostIp: asString(bindingObject?.HostIp),
        hostPort,
        containerPort,
        protocol,
        raw: binding
      });
    }
  }

  return ports;
}

export function parseInspectMounts(value: unknown): RuntimeMount[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    const object = asRecord(entry);
    if (!object) {
      return [];
    }

    return [{
      name: asString(object.Name),
      source: asString(object.Source),
      destination: asString(object.Destination),
      type: asString(object.Type),
      raw: entry
    }];
  });
}

export function mergeRuntimeContainers(
  inspectContainers: RuntimeContainer[],
  psContainers: RuntimeContainer[]
): RuntimeContainer[] {
  if (inspectContainers.length === 0) {
    return psContainers;
  }

  const psById = new Map(psContainers.filter((container) => container.id).map((container) => [container.id as string, container]));
  const merged = inspectContainers.map((container) => {
    const psMatch = [...psById.entries()].find(([id]) => container.id?.startsWith(id) || id.startsWith(container.id ?? ""));
    if (!psMatch) {
      return container;
    }

    const psContainer = psMatch[1];
    return {
      ...container,
      ports: container.ports.length > 0 ? container.ports : psContainer.ports,
      image: container.image ?? psContainer.image,
      serviceName: container.serviceName ?? psContainer.serviceName,
      projectName: container.projectName ?? psContainer.projectName
    };
  });

  const inspectIds = new Set(merged.map((container) => container.id).filter(Boolean));
  const extras = psContainers.filter((container) => {
    if (!container.id) {
      return true;
    }

    return ![...inspectIds].some((id) => id?.startsWith(container.id as string) || container.id?.startsWith(id as string));
  });

  return merged.concat(extras);
}

function normalizeContainerName(value: string): string {
  return value.replace(/^\//, "");
}

function inferServiceFromName(name: string): string | undefined {
  const normalized = name.replace(/^\//, "");
  const composeMatch = normalized.match(/^(?:.+?[-_])(?<service>[^-_]+)[-_]\d+$/);
  return composeMatch?.groups?.service;
}

function normalizeRestartPolicy(value: string | undefined): string | undefined {
  if (!value || value === "no") {
    return value;
  }

  return value;
}

function asRecord(value: unknown): UnknownRecord | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as UnknownRecord
    : undefined;
}

function asString(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  return undefined;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}
