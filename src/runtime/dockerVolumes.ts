import { readFile } from "node:fs/promises";
import type { RuntimeVolume } from "../types.js";
import { parseDockerLabels } from "./dockerPs.js";

type UnknownRecord = Record<string, unknown>;

export async function parseDockerVolumesFile(filePath: string): Promise<RuntimeVolume[]> {
  const contents = await readFile(filePath, "utf8");
  return parseDockerVolumesJsonl(contents);
}

export function parseDockerVolumesJsonl(contents: string): RuntimeVolume[] {
  return contents
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => parseJsonLine(line, index))
    .map((record) => ({
      name: asString(record.Name) ?? asString(record.name) ?? "unknown",
      driver: asString(record.Driver),
      labels: parseDockerLabels(record.Labels),
      mountpoint: asString(record.Mountpoint),
      raw: record
    }));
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
    throw new Error(`Invalid docker volume JSONL on line ${index + 1}: ${message}`);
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
