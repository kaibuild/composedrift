# I built an open-source runtime drift detector for self-hosted Docker Compose stacks

GitHub: https://github.com/kozinkaihatusya/composedrift

I built ComposeDrift because I kept seeing the same problem in self-hosted setups: `docker-compose.yml` says one thing, but the server has a slightly different reality after months of manual fixes, experiments, old containers, and forgotten volumes.

ComposeDrift compares:

- `docker-compose.yml`
- exported `docker ps` output
- exported `docker inspect` output
- exported `docker volume ls` output

It reports orphan containers, missing services, port drift, image/tag drift, restart policy drift, stale volumes, and unexpected exposed ports.

The MVP runs locally, works with Docker, does not connect to the Docker socket, and does not modify containers or volumes. It only reads exported files and prints Markdown or JSON reports.

I would appreciate feedback from people running real self-hosted Compose stacks. If it looks useful, a GitHub star also helps other self-hosters find it.

I am also collecting interest for a hosted SelfHostGuard dashboard and setup reviews, but the CLI itself is free and open source.
