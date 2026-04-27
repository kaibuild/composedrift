# ComposeDrift - open-source runtime drift detector for Docker Compose

GitHub: https://github.com/kozinkaihatusya/composedrift

I built ComposeDrift for self-hosted Docker Compose stacks where the Compose file and the running Docker state may have drifted over time.

It compares `docker-compose.yml` with exported Docker runtime data and reports orphan containers, missing services, port drift, image/tag drift, restart policy drift, stale volumes, and unexpected exposed ports.

The MVP runs locally, reads exported files only, does not access the Docker socket, and does not modify containers or volumes.

Feedback from people running homelab or small-team Compose stacks would be welcome.
