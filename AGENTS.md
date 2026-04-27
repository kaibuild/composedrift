# AGENTS.md

## Project purpose

ComposeDrift is a TypeScript CLI tool for self-hosted Docker Compose runtime drift review.

It compares desired state from `docker-compose.yml` with actual state from exported Docker runtime files and reports drift. The MVP is read-only and local-only.

## Code style rules

- Keep code simple, readable, modular, and easy for open-source contributors to understand.
- Use TypeScript with strict types.
- Put individual checks in `src/rules/`.
- Put shared types in `src/types.ts`.
- Put runtime parsers in `src/runtime/`.
- Put report rendering in `src/report/`.
- Prefer small pure functions for rule logic.
- Avoid hidden network calls.
- Do not build a web dashboard unless explicitly requested.

## MVP safety rules

- Do not connect to Docker socket in the MVP.
- Do not query Docker Engine directly in the MVP.
- Do not connect to containers.
- Do not modify `docker-compose.yml`.
- Do not stop, start, remove, or update containers.
- Do not remove volumes.
- Do not add cloud or hosted functionality unless explicitly requested.
- Do not add authentication unless explicitly requested.
- ComposeDrift must remain read-only in the MVP.

## Testing rules

- Use Vitest for unit tests.
- Add tests for new rules and parser behavior.
- Run `npm test` before committing.
- Run `npm run build` before committing.
- If Docker behavior changes, run the Docker build and example Docker command.

## README update rules

- Update `README.md` when CLI flags, inputs, outputs, limitations, or behavior change.
- Keep warnings clear: ComposeDrift is heuristic, local, read-only, and not a full security audit.
- Do not claim the hosted dashboard exists until it does.

## Git workflow rules

- Work on a feature branch.
- Do not force push.
- Do not delete `LICENSE`.
- Do not commit secrets, `.env` files, `node_modules`, `dist`, build artifacts, coverage, OS junk, or unrelated files.
- Add relevant files only.
- Run tests and build before committing.

## Security and safety rules

- Do not commit secrets or private runtime data.
- Do not paste private `docker inspect` output into public issues.
- Avoid including raw Compose service objects or raw Docker inspect payloads in reports because they may contain sensitive data.
- ComposeDrift findings are heuristic and must be reviewed by the operator.

## End-of-task reporting

End every task with:

- current working directory
- branch name
- commit hash, if committed
- push status
- PR link, if available
- merge status, if applicable
- tests and build run
- remaining manual tasks
