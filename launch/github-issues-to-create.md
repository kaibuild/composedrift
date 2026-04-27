# GitHub issues to create manually

The GitHub repository was not available from this local folder, so these issue drafts can be created manually after the repository exists.

## 1. Add HTML report output

Labels: `enhancement`, `reporting`

### Goal

Add `--format html` output for local human-readable reports.

### Why this matters

Markdown is useful for terminals and CI artifacts, but HTML would make reports easier to inspect and share privately.

### Expected behavior

`composedrift scan --format html` should print a complete HTML document to stdout.

### Implementation notes

- Keep rendering in `src/report/`.
- Do not add a web dashboard.
- Escape all user-provided/runtime values.
- Add tests for high, medium, low, and empty reports.

## 2. Add SARIF report output

Labels: `enhancement`, `reporting`, `integrations`

### Goal

Add `--format sarif` output.

### Why this matters

SARIF would let ComposeDrift findings appear in GitHub code scanning and other security tooling.

### Expected behavior

`composedrift scan --format sarif` should emit valid SARIF 2.1.0 JSON.

### Implementation notes

- Map ComposeDrift severities to SARIF levels.
- Keep rule metadata stable.
- Add tests with SARIF schema-like assertions.

## 3. Add GitHub Actions integration

Labels: `enhancement`, `integrations`, `docs`

### Goal

Provide a first-class GitHub Actions usage path.

### Why this matters

Small teams may want drift checks during scheduled or manual CI runs.

### Expected behavior

Documentation should show safe collection of Docker runtime files, running ComposeDrift, using `--fail-on high`, and uploading reports as artifacts.

### Implementation notes

- Start with documentation.
- Consider a reusable action only after the CLI behavior stabilizes.
- Avoid adding workflows that assume Docker runtime exists in every repo.

## 4. Add baseline / diff mode

Labels: `enhancement`, `drift`

### Goal

Support comparing the current report against a previous baseline.

### Why this matters

Operators may want to know what changed since the last accepted runtime state.

### Expected behavior

The CLI should accept a previous JSON report and highlight new, resolved, and unchanged findings.

### Implementation notes

- Use stable finding fingerprints.
- Avoid including raw private runtime data in fingerprints.
- Add tests for new/resolved/unchanged findings.

## 5. Add direct Docker socket mode, opt-in only

Labels: `enhancement`, `drift`

### Goal

Add an optional mode that queries Docker Engine directly.

### Why this matters

Exported files are safe and simple, but direct mode could be more convenient for local operators.

### Expected behavior

Direct mode must be explicit and never the default.

### Implementation notes

- Keep the MVP file-input mode unchanged.
- Document the security tradeoffs clearly.
- Do not modify containers, volumes, networks, or Compose files.
- Add tests with mocked Docker API responses.

## 6. Add Docker context support

Labels: `enhancement`, `integrations`

### Goal

Support Docker contexts for future direct runtime collection.

### Why this matters

Many operators manage remote hosts through Docker contexts.

### Expected behavior

When direct mode exists, users should be able to select a Docker context explicitly.

### Implementation notes

- Do not implement before direct mode.
- Avoid implicit context selection surprises.
- Document how context selection affects runtime data collection.

## 7. Add remote host support

Labels: `enhancement`, `integrations`

### Goal

Explore safe remote host support for runtime drift scans.

### Why this matters

Self-hosters and small teams often manage multiple Docker hosts.

### Expected behavior

Remote host support should be explicit, documented, and read-only.

### Implementation notes

- Consider SSH-based file collection or Docker context integration.
- Do not store credentials.
- Keep local file-input mode as the base path.

## 8. Improve orphan volume detection

Labels: `enhancement`, `drift`, `good-first-issue`

### Goal

Reduce false positives in orphan/stale volume detection.

### Why this matters

Volume cleanup is risky. Findings must be conservative and clear.

### Expected behavior

ComposeDrift should better understand Compose-generated volume names, external volumes, and labels.

### Implementation notes

- Improve matching for project-prefixed volumes.
- Use `com.docker.compose.volume` labels when available.
- Add tests for external volume names and multiple Compose projects.

## 9. Improve image drift detection

Labels: `enhancement`, `drift`

### Goal

Improve image reference normalization and digest comparisons.

### Why this matters

Image names can include registries, namespaces, tags, and digests. False positives should be minimized.

### Expected behavior

ComposeDrift should compare equivalent Docker Hub references consistently and handle digest evidence when available.

### Implementation notes

- Add tests for Docker Hub short names, registry ports, digests, and untagged images.
- Do not query registries.
- Keep comparisons based on exported runtime data.

## 10. Add rule documentation

Labels: `docs`, `good-first-issue`

### Goal

Document each rule, severity, evidence fields, and limitations.

### Why this matters

Users need to understand why a finding appears and how to review it safely.

### Expected behavior

Add documentation pages for orphan containers, missing services, port drift, image drift, restart policy drift, orphan volumes, and unexpected exposure.

### Implementation notes

- Keep examples sanitized.
- Explain false-positive cases.
- Link from README.
