export type Severity = "high" | "medium" | "low";

export interface ComposePort {
  hostIp?: string;
  published?: string;
  target: string;
  protocol: string;
  raw: string;
}

export interface ComposeVolume {
  source?: string;
  target?: string;
  type: "named" | "bind" | "anonymous";
  raw: string;
}

export interface ComposeService {
  name: string;
  image?: string;
  restart?: string;
  ports: ComposePort[];
  volumes: ComposeVolume[];
  containerName?: string;
  raw?: Record<string, unknown>;
}

export interface ComposeState {
  filePath: string;
  services: ComposeService[];
  serviceNames: string[];
  volumes: string[];
}

export interface RuntimePort {
  hostIp?: string;
  hostPort: string;
  containerPort: string;
  protocol: string;
  raw?: unknown;
}

export interface RuntimeMount {
  name?: string;
  source?: string;
  destination?: string;
  type?: string;
  raw?: unknown;
}

export interface RuntimeContainer {
  id?: string;
  name: string;
  serviceName?: string;
  projectName?: string;
  image?: string;
  imageId?: string;
  repoDigests: string[];
  labels: Record<string, string>;
  ports: RuntimePort[];
  mounts: RuntimeMount[];
  restartPolicy?: string;
  raw?: unknown;
}

export interface RuntimeVolume {
  name: string;
  driver?: string;
  labels: Record<string, string>;
  mountpoint?: string;
  raw?: unknown;
}

export interface RuntimeState {
  containers: RuntimeContainer[];
  volumes: RuntimeVolume[];
}

export interface Finding {
  ruleId: string;
  severity: Severity;
  service?: string;
  container?: string;
  title: string;
  description: string;
  evidence: Record<string, unknown>;
  recommendation: string;
}

export interface ScanInputs {
  composeFile: string;
  dockerPsFile: string;
  dockerInspectFile: string;
  dockerVolumesFile: string;
}

export interface ScanSummary {
  composeServices: number;
  runtimeContainers: number;
  orphanContainers: number;
  missingServices: number;
  portDrift: number;
  imageDrift: number;
  restartPolicyDrift: number;
  orphanVolumes: number;
  unexpectedExposure: number;
  high: number;
  medium: number;
  low: number;
}

export interface ScanResult {
  tool: "ComposeDrift";
  version: string;
  generatedAt: string;
  inputs: ScanInputs;
  summary: ScanSummary;
  composeServices: ComposeService[];
  runtimeContainers: RuntimeContainer[];
  volumes: RuntimeVolume[];
  findings: Finding[];
}

export interface ScanOptions {
  composeFile: string;
  dockerPsFile: string;
  dockerInspectFile: string;
  dockerVolumesFile: string;
}
