# Show HN: ComposeDrift - open-source runtime drift detector for Docker Compose

GitHub: https://github.com/kozinkaihatusya/composedrift

I built ComposeDrift for self-hosters who run Docker Compose stacks for months or years and eventually wonder whether `docker-compose.yml` still matches what is actually running.

It compares a Compose file with exported Docker runtime state and reports:

- orphan containers
- missing services
- port drift
- image/tag drift
- restart policy drift
- stale or orphan volumes

The MVP runs locally, reads exported files, does not access the Docker socket, and does not modify anything.

It is intentionally small and heuristic. Feedback from people running real homelab or small-team Compose stacks would be very useful.
