# Contributing to ComposeDrift

Thanks for helping improve ComposeDrift.

## Install

```bash
npm install
npm run build
```

## Run tests

```bash
npm test
```

## Run the CLI locally

```bash
npm run build
node dist/cli.js scan \
  --compose ./examples/docker-compose.yml \
  --docker-ps ./examples/docker-ps.jsonl \
  --docker-inspect ./examples/docker-inspect.json \
  --docker-volumes ./examples/docker-volumes.jsonl \
  --format markdown
```

## Generate example runtime input files

On the Docker host you want to review:

```bash
docker ps --format '{{json .}}' > docker-ps.jsonl
docker inspect $(docker ps -q) > docker-inspect.json
docker volume ls --format '{{json .}}' > docker-volumes.jsonl
```

Review and sanitize files before sharing any snippets publicly.

## Add a new rule

1. Add the rule implementation in `src/rules/`.
2. Use shared types from `src/types.ts`.
3. Keep the rule read-only and deterministic.
4. Add focused tests in `tests/`.
5. Add the rule to `src/index.ts`.
6. Update README/report documentation if the output changes.

Each finding should include:

- `ruleId`
- `severity`
- `title`
- `description`
- `evidence`
- `recommendation`

## Open an issue or PR

Before opening an issue:

- search existing issues
- remove secrets and private infrastructure details
- include sanitized snippets only when useful

Before opening a PR:

- run `npm test`
- run `npm run build`
- keep the change focused
- update docs when behavior changes

## Coding style expectations

- Prefer clear, boring TypeScript over clever abstractions.
- Keep parser code separate from rule code.
- Keep report rendering separate from detection logic.
- Avoid dependencies unless they materially improve maintainability.
- Do not add Docker socket access unless the feature is explicitly scoped and opt-in.
