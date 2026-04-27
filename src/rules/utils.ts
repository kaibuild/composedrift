import type { ComposeService, ComposeState, RuntimeContainer, RuntimePort } from "../types.js";

export const riskyPorts = new Set(["5432", "3306", "6379", "27017", "9200", "8080", "9090", "3000"]);

export const criticalKeywords = [
  "postgres",
  "postgresql",
  "mysql",
  "mariadb",
  "mongodb",
  "mongo",
  "redis",
  "elasticsearch",
  "opensearch",
  "couchdb",
  "influxdb",
  "timescaledb",
  "cockroach",
  "vaultwarden",
  "gitea",
  "nextcloud",
  "immich",
  "homeassistant",
  "paperless"
];

export interface ImageRef {
  repository: string;
  tag?: string;
  digest?: string;
}

export function isRiskyPort(port: RuntimePort): boolean {
  return riskyPorts.has(port.hostPort) || riskyPorts.has(port.containerPort);
}

export function isBroadHost(hostIp: string | undefined): boolean {
  return !hostIp || hostIp === "0.0.0.0" || hostIp === "::" || hostIp === "[::]" || hostIp === "";
}

export function isLocalHost(hostIp: string | undefined): boolean {
  return hostIp === "127.0.0.1" || hostIp === "localhost" || hostIp === "::1" || hostIp === "[::1]";
}

export function hasPublicPorts(container: RuntimeContainer): boolean {
  return container.ports.some((port) => isBroadHost(port.hostIp));
}

export function hasRiskyPorts(container: RuntimeContainer): boolean {
  return container.ports.some((port) => isRiskyPort(port));
}

export function isCriticalService(service: ComposeService): boolean {
  return includesCriticalKeyword(`${service.name} ${service.image ?? ""}`);
}

export function isImportantVolume(name: string): boolean {
  return includesCriticalKeyword(name) || /data|db|database|backup|media|uploads|storage/i.test(name);
}

export function includesCriticalKeyword(value: string): boolean {
  const normalized = value.toLowerCase();
  return criticalKeywords.some((keyword) => normalized.includes(keyword));
}

export function getRuntimeServiceName(container: RuntimeContainer, compose: ComposeState): string | undefined {
  if (container.serviceName && compose.serviceNames.includes(container.serviceName)) {
    return container.serviceName;
  }

  const name = normalizeName(container.name);
  const imageTail = getImageTail(container.image);

  for (const service of compose.services) {
    const serviceName = normalizeName(service.name);
    const containerName = service.containerName ? normalizeName(service.containerName) : undefined;

    if (name === serviceName || name === containerName) {
      return service.name;
    }

    if (name.endsWith(`_${serviceName}_1`) || name.endsWith(`-${serviceName}-1`)) {
      return service.name;
    }

    if (name.includes(`_${serviceName}_`) || name.includes(`-${serviceName}-`)) {
      return service.name;
    }

    if (imageTail && (imageTail === serviceName || imageTail.includes(serviceName))) {
      return service.name;
    }
  }

  return undefined;
}

export function buildServiceContainerMap(
  compose: ComposeState,
  containers: RuntimeContainer[]
): Map<string, RuntimeContainer[]> {
  const map = new Map<string, RuntimeContainer[]>(compose.serviceNames.map((name) => [name, []]));

  for (const container of containers) {
    const serviceName = getRuntimeServiceName(container, compose);
    if (!serviceName) {
      continue;
    }

    map.set(serviceName, [...(map.get(serviceName) ?? []), container]);
  }

  return map;
}

export function findComposeService(compose: ComposeState, name: string | undefined): ComposeService | undefined {
  return compose.services.find((service) => service.name === name);
}

export function parseImageRef(value: string | undefined): ImageRef | undefined {
  if (!value) {
    return undefined;
  }

  const [withoutDigest, digest] = value.split("@", 2);
  const lastSlash = withoutDigest.lastIndexOf("/");
  const lastColon = withoutDigest.lastIndexOf(":");
  const hasTag = lastColon > lastSlash;
  const repository = hasTag ? withoutDigest.slice(0, lastColon) : withoutDigest;
  const tag = hasTag ? withoutDigest.slice(lastColon + 1) : undefined;

  return {
    repository: normalizeRepository(repository),
    tag,
    digest
  };
}

export function normalizeRepository(value: string): string {
  const normalized = value.toLowerCase();
  if (!normalized.includes("/")) {
    return `docker.io/library/${normalized}`;
  }

  if (normalized.split("/").length === 2 && !normalized.startsWith("docker.io/") && !normalized.includes(".")) {
    return `docker.io/${normalized}`;
  }

  return normalized;
}

export function volumeMatchesComposeName(runtimeName: string, composeName: string): boolean {
  return runtimeName === composeName
    || runtimeName.endsWith(`_${composeName}`)
    || runtimeName.endsWith(`-${composeName}`);
}

function normalizeName(value: string): string {
  return value.replace(/^\//, "").toLowerCase();
}

function getImageTail(value: string | undefined): string | undefined {
  const ref = parseImageRef(value);
  if (!ref) {
    return undefined;
  }

  return ref.repository.split("/").pop();
}
