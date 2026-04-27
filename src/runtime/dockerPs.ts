import { readFile } from "node:fs/promises";
import type { RuntimeContainer, RuntimePort } from "../types.js";

type UnknownRecord = Record<string, unknown>;

export async function parseDockerPsFile(filePath: string): Promise<RuntimeContainer[]> {
  const contents = await readFile(filePath, "utf8");
  return parseDockerPsJsonl(contents);
}

export function parseDockerPsJsonl(contents: string): RuntimeContainer[] {
  return contents
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => parseJsonLine(line, index))
    .map((record) => dockerPsRecordToContainer(record));
}

export function parseDockerPsPorts(value: string | undefined): RuntimePort[] {
  if (!value) {
    return [];
  }

  const ports: RuntimePort[] = [];
  for (const part of value.split(",")) {
    const trimmed = part.trim();
    const match = trimmed.match(/^(?<hostIp>[^:]+|\[.*\]|::):(?<hostPort>\d+)->(?<containerPort>\d+)\/(?<protocol>\w+)$/)
      ?? trimmed.match(/^(?<hostPort>\d+)->(?<containerPort>\d+)\/(?<protocol>\w+)$/);

    if (!match?.groups) {
      continue;
    }

    ports.push({
      hostIp: stripIpv6Brackets(match.groups.hostIp),
      hostPort: match.groups.hostPort,
      containerPort: match.groups.containerPort,
      protocol: match.groups.protocol,
      raw: trimmed
    });
  }

  return ports;
}

export function parseDockerLabels(value: unknown): Record<string, string> {
  if (!value) {
    return {};
  }

  if (typeof value === "object" && !Array.isArray(value)) {
    return Object.fromEntries(
      Object.entries(value as UnknownRecord)
        .filter((entry): entry is [string, string | number | boolean] => {
          const [, item] = entry;
          return ["string", "number", "boolean"].includes(typeof item);
        })
        .map(([key, item]) => [key, String(item)])
    );
  }

  if (typeof value !== "string") {
    return {};
  }

  const labels: Record<string, string> = {};
  for (const item of value.split(",")) {
    const [key, ...rest] = item.split("=");
    if (key) {
      labels[key.trim()] = rest.join("=").trim();
    }
  }

  return labels;
}

function dockerPsRecordToContainer(record: UnknownRecord): RuntimeContainer {
  const labels = parseDockerLabels(record.Labels);
  const name = asString(record.Names) ?? asString(record.Name) ?? asString(record.ID) ?? "unknown";

  return {
    id: asString(record.ID),
    name,
    serviceName: labels["com.docker.compose.service"],
    projectName: labels["com.docker.compose.project"],
    image: asString(record.Image),
    imageId: undefined,
    repoDigests: [],
    labels,
    ports: parseDockerPsPorts(asString(record.Ports)),
    mounts: [],
    restartPolicy: undefined,
    raw: record
  };
}

function parseJsonLine(line: string, index: number): UnknownRecord {
  try {
    const parsed = JSON.parse(line) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("line is not an object");
    }

    return parsed as UnknownRecord;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid docker ps JSONL on line ${index + 1}: ${message}`);
  }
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

function stripIpv6Brackets(value: string | undefined): string | undefined {
  return value?.replace(/^\[/, "").replace(/\]$/, "");
}
