# How to detect runtime drift in your self-hosted Docker Compose stack

`docker-compose.yml` is usually the intended source of truth.

The Docker host does not always stay aligned with it.

Manual debugging, old containers, changed ports, image tag changes, and stale volumes can create runtime drift. The Compose file says one thing. The running host says another.

## Orphan containers left running

Orphan containers are containers that do not map back to a service in the Compose file.

They may be old experiments or temporary tools. They may also expose ports or mount important volumes.

## Stale volumes nobody remembers

Volumes are persistent, so they can easily outlive the services that created them.

They should not be deleted just because they look old, but they should be reviewed.

## Ports exposed at runtime

A Compose file can suggest localhost-only exposure while runtime Docker state shows a public host binding.

That difference is worth catching early, especially for database and admin ports.

## Image tags changing

Runtime image tags can drift from the Compose file through manual changes or scripts.

ComposeDrift compares the declared image with the runtime image reported by Docker inspect. It does not query registries.

## No source of truth

For homelab and small-team servers, the source of truth often becomes memory.

That is fragile.

## Why I built ComposeDrift

ComposeDrift is an open-source CLI that compares a Compose file with exported Docker runtime state and reports drift.

It detects orphan containers, missing services, port drift, image/tag drift, restart policy drift, stale volumes, and unexpected exposed services.

The MVP runs locally, reads exported files only, does not access the Docker socket, and does not modify containers, volumes, networks, or Compose files.

## What might come next

Possible next steps include HTML reports, SARIF output, GitHub Actions integration, baseline/diff mode, scheduled scans, Docker context support, remote host support, and a hosted SelfHostGuard dashboard.

GitHub link: https://github.com/kozinkaihatusya/composedrift
