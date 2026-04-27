import { readFile } from "node:fs/promises";
import YAML from "yaml";
import type { ComposePort, ComposeService, ComposeState, ComposeVolume } from "./types.js";

type UnknownRecord = Record<string, unknown>;

export async function parseComposeFile(filePath: string): Promise<ComposeState> {
  const contents = await readFile(filePath, "utf8");
  return parseCompose(contents, filePath);
}

export function parseCompose(contents: string, filePath = "docker-compose.yml"): ComposeState {
  const parsed = YAML.parse(contents) as UnknownRecord | null;
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Compose file must contain a YAML object.");
  }

  const servicesObject = asRecord(parsed.services);
  if (!servicesObject) {
    throw new Error("Compose file must contain a services object.");
  }

  const services: ComposeService[] = Object.entries(servicesObject).map(([name, value]) => {
    const raw = asRecord(value) ?? {};
    return {
      name,
      image: asString(raw.image),
      restart: normalizeRestart(asString(raw.restart)),
      ports: parseComposePorts(raw.ports),
      volumes: parseComposeServiceVolumes(raw.volumes),
      containerName: asString(raw.container_name),
      raw
    };
  });

  const topLevelVolumes = parseTopLevelVolumes(asRecord(parsed.volumes));
  const serviceVolumes = services
    .flatMap((service) => service.volumes)
    .filter((volume) => volume.type === "named" && volume.source)
    .map((volume) => volume.source as string);

  return {
    filePath,
    services,
    serviceNames: services.map((service) => service.name),
    volumes: unique([...topLevelVolumes, ...serviceVolumes])
  };
}

export function parseComposePorts(value: unknown): ComposePort[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    if (typeof entry === "string" || typeof entry === "number") {
      return [parseComposePortString(String(entry))];
    }

    const object = asRecord(entry);
    if (!object) {
      return [];
    }

    const target = asString(object.target);
    if (!target) {
      return [];
    }

    const protocol = asString(object.protocol) ?? "tcp";
    const published = asString(object.published);
    const hostIp = asString(object.host_ip);
    const raw = JSON.stringify(entry);

    return [{
      hostIp,
      published,
      target,
      protocol,
      raw
    }];
  });
}

export function parseComposePortString(value: string): ComposePort {
  const [withoutProtocol, protocol = "tcp"] = value.split("/");
  const parts = withoutProtocol.split(":");

  if (parts.length === 1) {
    return {
      target: normalizePort(parts[0]),
      protocol,
      raw: value
    };
  }

  if (parts.length === 2) {
    return {
      published: normalizePort(parts[0]),
      target: normalizePort(parts[1]),
      protocol,
      raw: value
    };
  }

  const target = parts.pop() ?? "";
  const published = parts.pop();
  const hostIp = parts.join(":");

  return {
    hostIp,
    published: published ? normalizePort(published) : undefined,
    target: normalizePort(target),
    protocol,
    raw: value
  };
}

export function parseComposeServiceVolumes(value: unknown): ComposeVolume[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    if (typeof entry === "string") {
      return [parseComposeVolumeString(entry)];
    }

    const object = asRecord(entry);
    if (!object) {
      return [];
    }

    const source = asString(object.source);
    const target = asString(object.target);
    const declaredType = asString(object.type);
    const type = declaredType === "bind" || isBindSource(source)
      ? "bind"
      : source
        ? "named"
        : "anonymous";

    return [{
      source,
      target,
      type,
      raw: JSON.stringify(entry)
    }];
  });
}

export function parseComposeVolumeString(value: string): ComposeVolume {
  const parts = value.split(":");

  if (parts.length === 1) {
    return {
      target: parts[0],
      type: "anonymous",
      raw: value
    };
  }

  const [source, target] = parts;

  return {
    source,
    target,
    type: isBindSource(source) ? "bind" : "named",
    raw: value
  };
}

function parseTopLevelVolumes(volumes: UnknownRecord | undefined): string[] {
  if (!volumes) {
    return [];
  }

  const names: string[] = [];
  for (const [key, value] of Object.entries(volumes)) {
    names.push(key);
    const object = asRecord(value);
    const explicitName = asString(object?.name);
    if (explicitName) {
      names.push(explicitName);
    }
  }

  return unique(names);
}

function normalizeRestart(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  return value.trim();
}

function normalizePort(value: string): string {
  return value.trim().replace(/^"|"$/g, "");
}

function isBindSource(source: string | undefined): boolean {
  if (!source) {
    return false;
  }

  return source.startsWith(".")
    || source.startsWith("/")
    || source.startsWith("~")
    || source.includes("\\");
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

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}
