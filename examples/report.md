# ComposeDrift Report

- Compose file: `./examples/docker-compose.yml`
- Docker ps file: `./examples/docker-ps.jsonl`
- Docker inspect file: `./examples/docker-inspect.json`
- Docker volumes file: `./examples/docker-volumes.jsonl`
- Generated: `2026-04-27T19:06:14.733Z`
- Total services in Compose: **4**
- Total runtime containers: **3**
- Total findings: **16**

## Findings by severity

### High (9)

- **[HIGH] Running container is not declared in Compose: adminer** (container: `adminer`)
  - A running container appears in the exported Docker runtime state, but no matching service exists in the Compose file.
  - Recommendation: Confirm whether this container should be added to the Compose file, stopped, or intentionally documented as outside this stack.
  - Evidence: `{"container":"adminer","image":"adminer:latest","ports":[{"hostIp":"0.0.0.0","hostPort":"8080","containerPort":"8080","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8080"}}],"labels":{}}`

- **[HIGH] Compose service is not running: cache** (service: `cache`)
  - A service exists in docker-compose.yml, but no matching running container was found in the exported runtime state.
  - Recommendation: Check whether the service is intentionally stopped. If not, start the stack or inspect recent deployment/runtime failures.
  - Evidence: `{"service":"cache","image":"redis:7"}`

- **[HIGH] Runtime exposes web more broadly than Compose** (service: `web`, container: `composedrift-web-1`)
  - Compose suggests a localhost-only port binding, but Docker runtime shows a broad host binding.
  - Recommendation: Recreate the container with the localhost binding, or intentionally update Compose after reviewing exposure.
  - Evidence: `{"service":"web","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8081","containerPort":"80","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8081"}},"composePorts":[{"hostIp":"127.0.0.1","published":"8080","target":"80","protocol":"tcp","raw":"127.0.0.1:8080:80"}]}`

- **[HIGH] Runtime publishes undeclared port for db** (service: `db`, container: `composedrift-db-1`)
  - Docker runtime publishes a port that is not declared for this service in the Compose file.
  - Recommendation: Either remove the runtime port exposure or declare the intended port mapping in Compose.
  - Evidence: `{"service":"db","runtimePort":{"hostIp":"0.0.0.0","hostPort":"5432","containerPort":"5432","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"5432"}},"composePorts":[]}`

- **[HIGH] Runtime volume is not declared in Compose: old-nextcloud-data**
  - A Docker volume exists in runtime state, but it is not referenced by the Compose file.
  - Recommendation: Review the volume before deleting anything. If it is still needed, add it to Compose or document it as external.
  - Evidence: `{"volume":"old-nextcloud-data","driver":"local","composeVolumes":["web-data","db-data"]}`

- **[HIGH] Runtime volume is not mounted by a running container: old-nextcloud-data**
  - A Docker volume exists but does not appear in the mounts of any running container in docker inspect output.
  - Recommendation: Treat this as a cleanup candidate only after backing up and confirming no stopped container still needs it.
  - Evidence: `{"volume":"old-nextcloud-data","driver":"local"}`

- **[HIGH] Named volume is mounted by a non-Compose container: legacy-db-data** (container: `adminer`)
  - A named Docker volume is used by a runtime container that does not map to any Compose service.
  - Recommendation: Confirm whether the container should be managed by Compose before changing or removing the volume.
  - Evidence: `{"container":"adminer","volume":"legacy-db-data","destination":"/var/lib/adminer"}`

- **[HIGH] Unexpected broad port exposure on composedrift-db-1** (service: `db`, container: `composedrift-db-1`)
  - Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.
  - Recommendation: Review whether this service should be reachable beyond localhost or a private network.
  - Evidence: `{"service":"db","container":"composedrift-db-1","runtimePort":{"hostIp":"0.0.0.0","hostPort":"5432","containerPort":"5432","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"5432"}},"composePorts":[]}`

- **[HIGH] Unexpected broad port exposure on adminer** (container: `adminer`)
  - Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.
  - Recommendation: Review whether this service should be reachable beyond localhost or a private network.
  - Evidence: `{"container":"adminer","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8080","containerPort":"8080","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8080"}},"composePorts":[]}`

### Medium (7)

- **[MEDIUM] Compose service is not running: worker** (service: `worker`)
  - A service exists in docker-compose.yml, but no matching running container was found in the exported runtime state.
  - Recommendation: Check whether the service is intentionally stopped. If not, start the stack or inspect recent deployment/runtime failures.
  - Evidence: `{"service":"worker","image":"ghcr.io/example/worker:1.0"}`

- **[MEDIUM] Runtime port mapping differs for web** (service: `web`, container: `composedrift-web-1`)
  - The runtime host port differs from the published port declared in Compose.
  - Recommendation: Recreate the container from the Compose file or update Compose if the runtime mapping is intentional.
  - Evidence: `{"service":"web","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8081","containerPort":"80","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8081"}},"composePorts":[{"hostIp":"127.0.0.1","published":"8080","target":"80","protocol":"tcp","raw":"127.0.0.1:8080:80"}]}`

- **[MEDIUM] Runtime image tag differs for web** (service: `web`, container: `composedrift-web-1`)
  - The running container image tag differs from the tag declared in Compose.
  - Recommendation: Pin the intended tag in Compose and recreate the service, or update Compose to match the intended runtime image.
  - Evidence: `{"composeImage":"nginx:1.25","runtimeImage":"nginx:latest","composeTag":"1.25","runtimeTag":"latest"}`

- **[MEDIUM] Runtime restart policy differs for web** (service: `web`, container: `composedrift-web-1`)
  - Compose declares a restart policy, but Docker runtime reports a different policy.
  - Recommendation: Recreate the container from Compose or update the Compose restart policy if the runtime behavior is intentional.
  - Evidence: `{"composeRestart":"unless-stopped","runtimeRestart":"always"}`

- **[MEDIUM] Runtime volume is not declared in Compose: unused-volume**
  - A Docker volume exists in runtime state, but it is not referenced by the Compose file.
  - Recommendation: Review the volume before deleting anything. If it is still needed, add it to Compose or document it as external.
  - Evidence: `{"volume":"unused-volume","driver":"local","composeVolumes":["web-data","db-data"]}`

- **[MEDIUM] Runtime volume is not mounted by a running container: unused-volume**
  - A Docker volume exists but does not appear in the mounts of any running container in docker inspect output.
  - Recommendation: Treat this as a cleanup candidate only after backing up and confirming no stopped container still needs it.
  - Evidence: `{"volume":"unused-volume","driver":"local"}`

- **[MEDIUM] Unexpected broad port exposure on composedrift-web-1** (service: `web`, container: `composedrift-web-1`)
  - Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.
  - Recommendation: Review whether this service should be reachable beyond localhost or a private network.
  - Evidence: `{"service":"web","container":"composedrift-web-1","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8081","containerPort":"80","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8081"}},"composePorts":[{"hostIp":"127.0.0.1","published":"8080","target":"80","protocol":"tcp","raw":"127.0.0.1:8080:80"}]}`

### Low (0)

No findings.

## Drift summary

| Category | Count |
| --- | ---: |
| Orphan containers | 1 |
| Missing services | 2 |
| Port drift | 3 |
| Image drift | 1 |
| Restart policy drift | 1 |
| Orphan/stale volumes | 5 |
| Unexpected exposure | 3 |

## Orphan containers

- **[HIGH] Running container is not declared in Compose: adminer** (container: `adminer`)
  - A running container appears in the exported Docker runtime state, but no matching service exists in the Compose file.
  - Recommendation: Confirm whether this container should be added to the Compose file, stopped, or intentionally documented as outside this stack.
  - Evidence: `{"container":"adminer","image":"adminer:latest","ports":[{"hostIp":"0.0.0.0","hostPort":"8080","containerPort":"8080","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8080"}}],"labels":{}}`

## Missing services

- **[HIGH] Compose service is not running: cache** (service: `cache`)
  - A service exists in docker-compose.yml, but no matching running container was found in the exported runtime state.
  - Recommendation: Check whether the service is intentionally stopped. If not, start the stack or inspect recent deployment/runtime failures.
  - Evidence: `{"service":"cache","image":"redis:7"}`

- **[MEDIUM] Compose service is not running: worker** (service: `worker`)
  - A service exists in docker-compose.yml, but no matching running container was found in the exported runtime state.
  - Recommendation: Check whether the service is intentionally stopped. If not, start the stack or inspect recent deployment/runtime failures.
  - Evidence: `{"service":"worker","image":"ghcr.io/example/worker:1.0"}`

## Port drift

- **[MEDIUM] Runtime port mapping differs for web** (service: `web`, container: `composedrift-web-1`)
  - The runtime host port differs from the published port declared in Compose.
  - Recommendation: Recreate the container from the Compose file or update Compose if the runtime mapping is intentional.
  - Evidence: `{"service":"web","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8081","containerPort":"80","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8081"}},"composePorts":[{"hostIp":"127.0.0.1","published":"8080","target":"80","protocol":"tcp","raw":"127.0.0.1:8080:80"}]}`

- **[HIGH] Runtime exposes web more broadly than Compose** (service: `web`, container: `composedrift-web-1`)
  - Compose suggests a localhost-only port binding, but Docker runtime shows a broad host binding.
  - Recommendation: Recreate the container with the localhost binding, or intentionally update Compose after reviewing exposure.
  - Evidence: `{"service":"web","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8081","containerPort":"80","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8081"}},"composePorts":[{"hostIp":"127.0.0.1","published":"8080","target":"80","protocol":"tcp","raw":"127.0.0.1:8080:80"}]}`

- **[HIGH] Runtime publishes undeclared port for db** (service: `db`, container: `composedrift-db-1`)
  - Docker runtime publishes a port that is not declared for this service in the Compose file.
  - Recommendation: Either remove the runtime port exposure or declare the intended port mapping in Compose.
  - Evidence: `{"service":"db","runtimePort":{"hostIp":"0.0.0.0","hostPort":"5432","containerPort":"5432","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"5432"}},"composePorts":[]}`

## Image drift

- **[MEDIUM] Runtime image tag differs for web** (service: `web`, container: `composedrift-web-1`)
  - The running container image tag differs from the tag declared in Compose.
  - Recommendation: Pin the intended tag in Compose and recreate the service, or update Compose to match the intended runtime image.
  - Evidence: `{"composeImage":"nginx:1.25","runtimeImage":"nginx:latest","composeTag":"1.25","runtimeTag":"latest"}`

## Restart policy drift

- **[MEDIUM] Runtime restart policy differs for web** (service: `web`, container: `composedrift-web-1`)
  - Compose declares a restart policy, but Docker runtime reports a different policy.
  - Recommendation: Recreate the container from Compose or update the Compose restart policy if the runtime behavior is intentional.
  - Evidence: `{"composeRestart":"unless-stopped","runtimeRestart":"always"}`

## Orphan/stale volumes

- **[HIGH] Runtime volume is not declared in Compose: old-nextcloud-data**
  - A Docker volume exists in runtime state, but it is not referenced by the Compose file.
  - Recommendation: Review the volume before deleting anything. If it is still needed, add it to Compose or document it as external.
  - Evidence: `{"volume":"old-nextcloud-data","driver":"local","composeVolumes":["web-data","db-data"]}`

- **[HIGH] Runtime volume is not mounted by a running container: old-nextcloud-data**
  - A Docker volume exists but does not appear in the mounts of any running container in docker inspect output.
  - Recommendation: Treat this as a cleanup candidate only after backing up and confirming no stopped container still needs it.
  - Evidence: `{"volume":"old-nextcloud-data","driver":"local"}`

- **[MEDIUM] Runtime volume is not declared in Compose: unused-volume**
  - A Docker volume exists in runtime state, but it is not referenced by the Compose file.
  - Recommendation: Review the volume before deleting anything. If it is still needed, add it to Compose or document it as external.
  - Evidence: `{"volume":"unused-volume","driver":"local","composeVolumes":["web-data","db-data"]}`

- **[MEDIUM] Runtime volume is not mounted by a running container: unused-volume**
  - A Docker volume exists but does not appear in the mounts of any running container in docker inspect output.
  - Recommendation: Treat this as a cleanup candidate only after backing up and confirming no stopped container still needs it.
  - Evidence: `{"volume":"unused-volume","driver":"local"}`

- **[HIGH] Named volume is mounted by a non-Compose container: legacy-db-data** (container: `adminer`)
  - A named Docker volume is used by a runtime container that does not map to any Compose service.
  - Recommendation: Confirm whether the container should be managed by Compose before changing or removing the volume.
  - Evidence: `{"container":"adminer","volume":"legacy-db-data","destination":"/var/lib/adminer"}`

## Unexpected exposed services

- **[MEDIUM] Unexpected broad port exposure on composedrift-web-1** (service: `web`, container: `composedrift-web-1`)
  - Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.
  - Recommendation: Review whether this service should be reachable beyond localhost or a private network.
  - Evidence: `{"service":"web","container":"composedrift-web-1","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8081","containerPort":"80","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8081"}},"composePorts":[{"hostIp":"127.0.0.1","published":"8080","target":"80","protocol":"tcp","raw":"127.0.0.1:8080:80"}]}`

- **[HIGH] Unexpected broad port exposure on composedrift-db-1** (service: `db`, container: `composedrift-db-1`)
  - Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.
  - Recommendation: Review whether this service should be reachable beyond localhost or a private network.
  - Evidence: `{"service":"db","container":"composedrift-db-1","runtimePort":{"hostIp":"0.0.0.0","hostPort":"5432","containerPort":"5432","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"5432"}},"composePorts":[]}`

- **[HIGH] Unexpected broad port exposure on adminer** (container: `adminer`)
  - Docker runtime shows a broad host port binding that is not clearly expected from the Compose file.
  - Recommendation: Review whether this service should be reachable beyond localhost or a private network.
  - Evidence: `{"container":"adminer","runtimePort":{"hostIp":"0.0.0.0","hostPort":"8080","containerPort":"8080","protocol":"tcp","raw":{"HostIp":"0.0.0.0","HostPort":"8080"}},"composePorts":[]}`

## Recommended next actions

- Review high severity findings first, especially broad database/admin port exposure.
- Recreate drifted containers from Compose when Compose is intended to be the source of truth.
- Do not delete volumes based only on this report. Back up and verify ownership first.
- Update Compose only when the runtime state is intentionally different.

## Limitations

- ComposeDrift MVP reads exported Docker data only.
- It does not connect to the Docker socket or query Docker Engine directly.
- It does not modify containers, volumes, networks, or Compose files.
- Findings are heuristic and should be reviewed by the operator.
- It is not a full runtime security audit.

