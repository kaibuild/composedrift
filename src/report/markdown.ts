import type { Finding, ScanResult, Severity } from "../types.js";

const severityOrder: Severity[] = ["high", "medium", "low"];
const sectionRules = [
  ["orphan-containers", "Orphan containers"],
  ["missing-services", "Missing services"],
  ["port-drift", "Port drift"],
  ["image-drift", "Image drift"],
  ["restart-policy-drift", "Restart policy drift"],
  ["orphan-volumes", "Orphan/stale volumes"],
  ["unexpected-exposure", "Unexpected exposed services"]
] as const;

export function renderMarkdownReport(result: ScanResult): string {
  const lines: string[] = [];

  lines.push("# ComposeDrift Report");
  lines.push("");
  lines.push(`- Compose file: \`${result.inputs.composeFile}\``);
  lines.push(`- Docker ps file: \`${result.inputs.dockerPsFile}\``);
  lines.push(`- Docker inspect file: \`${result.inputs.dockerInspectFile}\``);
  lines.push(`- Docker volumes file: \`${result.inputs.dockerVolumesFile}\``);
  lines.push(`- Generated: \`${result.generatedAt}\``);
  lines.push(`- Total services in Compose: **${result.summary.composeServices}**`);
  lines.push(`- Total runtime containers: **${result.summary.runtimeContainers}**`);
  lines.push(`- Total findings: **${result.findings.length}**`);
  lines.push("");

  lines.push("## Findings by severity");
  lines.push("");
  for (const severity of severityOrder) {
    const findings = result.findings.filter((finding) => finding.severity === severity);
    lines.push(`### ${capitalize(severity)} (${findings.length})`);
    lines.push("");
    if (findings.length === 0) {
      lines.push("No findings.");
      lines.push("");
      continue;
    }

    for (const finding of findings) {
      lines.push(formatFinding(finding));
      lines.push("");
    }
  }

  lines.push("## Drift summary");
  lines.push("");
  lines.push("| Category | Count |");
  lines.push("| --- | ---: |");
  lines.push(`| Orphan containers | ${result.summary.orphanContainers} |`);
  lines.push(`| Missing services | ${result.summary.missingServices} |`);
  lines.push(`| Port drift | ${result.summary.portDrift} |`);
  lines.push(`| Image drift | ${result.summary.imageDrift} |`);
  lines.push(`| Restart policy drift | ${result.summary.restartPolicyDrift} |`);
  lines.push(`| Orphan/stale volumes | ${result.summary.orphanVolumes} |`);
  lines.push(`| Unexpected exposure | ${result.summary.unexpectedExposure} |`);
  lines.push("");

  for (const [ruleId, title] of sectionRules) {
    lines.push(`## ${title}`);
    lines.push("");
    const findings = result.findings.filter((finding) => finding.ruleId === ruleId);
    if (findings.length === 0) {
      lines.push("No findings.");
      lines.push("");
      continue;
    }

    for (const finding of findings) {
      lines.push(formatFinding(finding));
      lines.push("");
    }
  }

  lines.push("## Recommended next actions");
  lines.push("");
  if (result.findings.length === 0) {
    lines.push("- Keep the exported runtime files with the report if you need an audit trail.");
    lines.push("- Re-run ComposeDrift after deployments or Docker cleanup.");
  } else {
    lines.push("- Review high severity findings first, especially broad database/admin port exposure.");
    lines.push("- Recreate drifted containers from Compose when Compose is intended to be the source of truth.");
    lines.push("- Do not delete volumes based only on this report. Back up and verify ownership first.");
    lines.push("- Update Compose only when the runtime state is intentionally different.");
  }
  lines.push("");

  lines.push("## Limitations");
  lines.push("");
  lines.push("- ComposeDrift MVP reads exported Docker data only.");
  lines.push("- It does not connect to the Docker socket or query Docker Engine directly.");
  lines.push("- It does not modify containers, volumes, networks, or Compose files.");
  lines.push("- Findings are heuristic and should be reviewed by the operator.");
  lines.push("- It is not a full runtime security audit.");
  lines.push("");

  return `${lines.join("\n")}\n`;
}

function formatFinding(finding: Finding): string {
  const scope = [
    finding.service ? `service: \`${finding.service}\`` : undefined,
    finding.container ? `container: \`${finding.container}\`` : undefined
  ].filter(Boolean).join(", ");

  const lines = [
    `- **[${finding.severity.toUpperCase()}] ${finding.title}**${scope ? ` (${scope})` : ""}`,
    `  - ${finding.description}`,
    `  - Recommendation: ${finding.recommendation}`,
    `  - Evidence: \`${compactJson(finding.evidence)}\``
  ];

  return lines.join("\n");
}

function compactJson(value: unknown): string {
  return JSON.stringify(value).replace(/`/g, "\\`");
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
