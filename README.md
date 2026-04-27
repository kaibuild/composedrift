# ComposeDrift

Open-source runtime drift detector for self-hosted Docker Compose stacks.

ComposeDrift compares the desired state in `docker-compose.yml` with exported Docker runtime state and reports where reality has drifted.

It is built for self-hosters, homelab users, small teams, and developers running Compose stacks on VPS, NAS, home servers, Tailscale, WireGuard, reverse proxies, or public cloud servers.

ComposeDrift runs locally. In the MVP it reads exported files only, does not connect to the Docker socket, does not send Compose files or runtime reports anywhere, and does not modify containers, volumes, networks, or Compose files.

## What ComposeDrift is

ComposeDrift is a lightweight runtime drift review tool for Docker Compose.

It is not just a static `docker-compose.yml` checker. The value is comparing:

- desired state from `docker-compose.yml`
- actual state from exported Docker runtime data

That makes it useful when a server has been running for months and nobody is completely sure whether the Compose file is still the source of truth.

## Why ComposeDrift exists

Self-hosted servers often accumulate small differences over time:

- a temporary container gets left running
- a database port is published during debugging and never removed
- a service in Compose is no longer running
- a running image tag differs from the pinned Compose tag
- restart policies were changed manually
- old named volumes are still present

ComposeDrift turns those differences into a report operators can review.

Findings are heuristic. They should be reviewed by the operator and should not be treated as proof of full runtime security.

## What it compares

ComposeDrift reads:

- `docker-compose.yml`
- `docker ps --format '{{json .}}'` output saved as JSONL
- `docker inspect $(docker ps -q)` output saved as JSON
- `docker volume ls --format '{{json .}}'` output saved as JSONL

It reports:

- containers running outside the Compose file
- Compose services that are not running
- runtime ports that differ from Compose ports
- image/tag drift
- restart policy drift
- orphan or stale volumes
- unexpected exposed services

## Who it is for

- self-hosters
- homelab users
- small teams running Docker Compose
- developers running services on VPS, NAS, home servers, or cloud servers
- operators who want a local, read-only runtime drift check

## Quick Start

Install dependencies and build:

```bash
npm install
npm run build
```

Run against the included example files:

```bash
node dist/cli.js scan \
  --compose ./examples/docker-compose.yml \
  --docker-ps ./examples/docker-ps.jsonl \
  --docker-inspect ./examples/docker-inspect.json \
  --docker-volumes ./examples/docker-volumes.jsonl \
  --format markdown
```

## Collect runtime input files

Run these commands on the Docker host you want to review:

```bash
docker ps --format '{{json .}}' > docker-ps.jsonl
docker inspect $(docker ps -q) > docker-inspect.json
docker volume ls --format '{{json .}}' > docker-volumes.jsonl
```

Then run ComposeDrift locally with those exported files:

```bash
composedrift scan \
  --compose ./docker-compose.yml \
  --docker-ps ./docker-ps.jsonl \
  --docker-inspect ./docker-inspect.json \
  --docker-volumes ./docker-volumes.jsonl \
  --format markdown
```

Do not paste private Compose files, secrets, credentials, or raw runtime inspection output into public issues.

## Run with Docker

Build the image:

```bash
docker build -t composedrift .
```

Run ComposeDrift against files in the current directory:

```bash
docker run --rm -v $(pwd):/scan composedrift scan \
  --compose /scan/examples/docker-compose.yml \
  --docker-ps /scan/examples/docker-ps.jsonl \
  --docker-inspect /scan/examples/docker-inspect.json \
  --docker-volumes /scan/examples/docker-volumes.jsonl \
  --format markdown
```

## Markdown report example

Markdown output includes:

- input files used
- generated timestamp
- service and container counts
- findings grouped by severity
- drift summary table
- orphan containers
- missing services
- port drift
- image drift
- restart policy drift
- orphan/stale volumes
- recommended next actions
- limitations

Generate a report:

```bash
composedrift scan \
  --compose ./examples/docker-compose.yml \
  --docker-ps ./examples/docker-ps.jsonl \
  --docker-inspect ./examples/docker-inspect.json \
  --docker-volumes ./examples/docker-volumes.jsonl \
  --format markdown > examples/report.md
```

## JSON report usage

Generate JSON:

```bash
composedrift scan \
  --compose ./examples/docker-compose.yml \
  --docker-ps ./examples/docker-ps.jsonl \
  --docker-inspect ./examples/docker-inspect.json \
  --docker-volumes ./examples/docker-volumes.jsonl \
  --format json > examples/report.json
```

The JSON report includes summary counts, Compose services, runtime containers, volumes, and findings.

## `--fail-on` / CI usage

Use `--fail-on` to make ComposeDrift fail CI when findings reach a severity threshold:

```bash
composedrift scan \
  --compose ./docker-compose.yml \
  --docker-ps ./docker-ps.jsonl \
  --docker-inspect ./docker-inspect.json \
  --docker-volumes ./docker-volumes.jsonl \
  --format markdown \
  --fail-on high
```

Allowed values:

- `none` - default, always exits 0 unless parsing or CLI usage fails
- `high` - exits 1 if any high finding exists
- `medium` - exits 1 if any medium or high finding exists
- `low` - exits 1 if any low, medium, or high finding exists

Parse errors and invalid CLI usage exit 2.

See [docs/ci-usage.md](docs/ci-usage.md) and [docs/github-actions-example.yml](docs/github-actions-example.yml).

## Current limitations

- No Docker socket access in the MVP
- No live Docker Engine query in the MVP
- No Kubernetes support in the MVP
- No external network scanning in the MVP
- No hosted dashboard in the MVP
- Findings are heuristic checks based on Compose and exported runtime data
- ComposeDrift does not prove full runtime security

## Roadmap

- direct Docker socket mode, opt-in only
- JSON report improvements
- HTML report output
- SARIF output
- GitHub Actions integration
- baseline / diff mode
- scheduled scans
- Docker context support
- remote host support
- hosted dashboard

## Hosted dashboard / paid support

ComposeDrift is free and open source.

A hosted SelfHostGuard dashboard may come later for teams that want:

- scheduled runtime drift checks
- scan history
- drift diffs over time
- alerts when unexpected containers or ports appear
- GitHub Actions integration
- Slack / Discord alerts
- multi-stack monitoring
- team reports

If you want early access, open an [Early Access Request](https://github.com/kozinkaihatusya/composedrift/issues/new?template=early_access_request.md).

If you need help reviewing your self-hosted runtime drift, Docker cleanup, or Compose source-of-truth setup, open a [Setup Review Request](https://github.com/kozinkaihatusya/composedrift/issues/new?template=setup_review_request.md).

No hosted dashboard is available yet, and support is not guaranteed.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

Good first contributions include:

- improving rule documentation
- adding test cases for real Compose patterns
- improving report formats
- reducing false positives
- adding examples with sanitized data

## Community

Use GitHub Issues for bugs, feature requests, early access interest, and setup review requests.

Never post secrets, credentials, private Compose files, raw inspection output, or sensitive infrastructure details in public issues.

## License

AGPL-3.0-only. See [LICENSE](LICENSE).
