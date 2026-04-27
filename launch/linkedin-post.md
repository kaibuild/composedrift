I built ComposeDrift, an open-source CLI for detecting runtime drift in Docker Compose stacks.

The idea is simple: `docker-compose.yml` is supposed to be the source of truth, but long-running self-hosted and small-team servers often drift over time.

ComposeDrift compares the Compose file with exported Docker runtime state and reports:

- orphan containers
- missing services
- port drift
- image/tag drift
- restart policy drift
- stale volumes
- unexpected exposed ports

The MVP runs locally, reads exported files only, does not access the Docker socket, and does not modify containers or volumes.

GitHub: https://github.com/kozinkaihatusya/composedrift
