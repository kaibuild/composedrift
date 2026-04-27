# How to detect runtime drift in your self-hosted Docker Compose stack

## Why docker-compose.yml is not always the same as runtime reality

For many self-hosted setups, `docker-compose.yml` starts as the source of truth. It defines the services, images, ports, restart policies, volumes, and networks that should exist.

After a few months, reality can become less clean.

Someone starts a one-off container to debug a problem. A port is temporarily exposed. A service is recreated with a different image tag. An old volume remains after an app migration. The Compose file still looks reasonable, but the running Docker host tells a different story.

That gap is runtime drift.

## Mistake 1: orphan containers left running

An orphan container is running on the host but is not represented by the Compose file you think manages the stack.

This can happen after manual `docker run` commands, old Compose project names, failed migrations, or temporary debugging.

The risk is not just clutter. The orphan container may expose ports, hold data, or keep an old admin tool reachable.

## Mistake 2: stale volumes nobody remembers

Docker volumes are intentionally persistent, which is useful until nobody knows what a volume belongs to.

A stale volume may be harmless, or it may contain old database data, uploads, backups, or private application state. It should not be deleted blindly, but it should be visible.

## Mistake 3: ports exposed at runtime but not expected in Compose

Port drift is one of the more important checks.

A Compose file might show a localhost-only binding like:

```yaml
ports:
  - "127.0.0.1:8080:80"
```

But runtime state might show the container broadly bound to `0.0.0.0`.

That does not automatically mean a compromise happened, but it is worth reviewing quickly.

## Mistake 4: image tags changing without the Compose file changing

If Compose says `postgres:15` but runtime says something else, the operator should know.

Tags can drift because of manual recreation, experiments, old deployment scripts, or accidental use of `latest`.

ComposeDrift does not query registries. It only compares what Compose declares with what Docker runtime reports.

## Mistake 5: no source of truth for homelab services

Homelabs often grow organically. A reverse proxy, monitoring, media apps, databases, home automation, and one-off tools may all live on the same Docker host.

Without a drift check, the source of truth becomes memory.

That does not scale well, even for one person.

## Why I built ComposeDrift

I built ComposeDrift as a small open-source CLI for runtime drift review.

It compares:

- `docker-compose.yml`
- exported `docker ps` output
- exported `docker inspect` output
- exported `docker volume ls` output

It reports orphan containers, missing services, port drift, image/tag drift, restart policy drift, orphan/stale volumes, and unexpected exposed services.

The MVP is intentionally read-only. It runs locally, reads exported files, does not access the Docker socket, and does not modify containers, volumes, networks, or Compose files.

## What might come next

Possible future work:

- direct Docker socket mode, opt-in only
- HTML and SARIF reports
- baseline and diff mode
- GitHub Actions integration
- scheduled scans
- Docker context and remote host support
- a hosted SelfHostGuard dashboard for teams that want scan history and alerts

For now, the goal is to make runtime drift visible without adding another service to run.

GitHub link: https://github.com/kozinkaihatusya/composedrift
