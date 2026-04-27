# How to detect runtime drift in your self-hosted Docker Compose stack

Docker Compose is often treated as the source of truth for a self-hosted server.

That works well until the running Docker host quietly changes.

A temporary container stays up. A port is exposed during debugging and never closed. A service is recreated with a different image tag. Old volumes remain after a migration. The Compose file still looks clean, but runtime reality is different.

This is runtime drift.

## Orphan containers

An orphan container is running but is not represented in the Compose file you expect to manage the stack.

Sometimes it is harmless. Sometimes it is an old admin tool, database helper, or forgotten experiment that still exposes a port.

## Stale volumes

Volumes are persistent by design. That also means they can outlive the services that used them.

A stale volume should not be deleted blindly, but operators should know it exists.

## Unexpected ports

Port drift is especially important.

Compose may show a localhost-only binding, while Docker runtime reports a broad `0.0.0.0` binding. That does not prove a security issue, but it deserves review.

## Image drift

If Compose declares one image tag and runtime reports another, the stack has drifted.

This can happen through manual changes, old scripts, or accidental reliance on `latest`.

## Why I built ComposeDrift

ComposeDrift is an open-source CLI that compares `docker-compose.yml` with exported Docker runtime state.

It reads:

- `docker ps --format '{{json .}}'`
- `docker inspect $(docker ps -q)`
- `docker volume ls --format '{{json .}}'`

It reports orphan containers, missing services, port drift, image/tag drift, restart policy drift, stale volumes, and unexpected exposure.

The MVP runs locally, reads exported files only, does not access the Docker socket, and does not modify containers or volumes.

It is not a full security audit. It is a lightweight drift review tool.

## What might come next

Future ideas include HTML reports, SARIF output, baseline/diff mode, GitHub Actions integration, scheduled scans, Docker context support, remote host support, and a possible hosted SelfHostGuard dashboard.

GitHub link: https://github.com/kozinkaihatusya/composedrift
