# CI usage

ComposeDrift can run in CI when your job has access to a Docker host and a Compose file.

The MVP does not query Docker Engine directly. CI should collect runtime state into files, then pass those files to ComposeDrift.

## Collect runtime state

```bash
docker ps --format '{{json .}}' > docker-ps.jsonl
docker inspect $(docker ps -q) > docker-inspect.json
docker volume ls --format '{{json .}}' > docker-volumes.jsonl
```

If no containers are running, guard the `docker inspect` command:

```bash
if [ -n "$(docker ps -q)" ]; then
  docker inspect $(docker ps -q) > docker-inspect.json
else
  echo "[]" > docker-inspect.json
fi
```

## Run ComposeDrift

```bash
composedrift scan \
  --compose ./docker-compose.yml \
  --docker-ps ./docker-ps.jsonl \
  --docker-inspect ./docker-inspect.json \
  --docker-volumes ./docker-volumes.jsonl \
  --format markdown \
  --fail-on high > composedrift-report.md
```

Use JSON for machine-readable output:

```bash
composedrift scan \
  --compose ./docker-compose.yml \
  --docker-ps ./docker-ps.jsonl \
  --docker-inspect ./docker-inspect.json \
  --docker-volumes ./docker-volumes.jsonl \
  --format json > composedrift-report.json
```

## Exit codes

- `0` means no selected threshold was violated.
- `1` means the selected `--fail-on` threshold was violated.
- `2` means invalid CLI usage or parse errors.

## Safety

Store reports as private CI artifacts if they include infrastructure details. Do not publish raw Docker inspection output unless it has been reviewed and sanitized.
