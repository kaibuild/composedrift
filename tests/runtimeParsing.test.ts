import { describe, expect, it } from "vitest";
import { parseDockerInspect } from "../src/runtime/dockerInspect.js";
import { parseDockerPsJsonl } from "../src/runtime/dockerPs.js";
import { parseDockerVolumesJsonl } from "../src/runtime/dockerVolumes.js";

describe("runtime parsers", () => {
  it("parses docker ps JSONL", () => {
    const containers = parseDockerPsJsonl('{"ID":"abc","Image":"nginx:1.25","Names":"stack-web-1","Ports":"0.0.0.0:8080->80/tcp","Labels":"com.docker.compose.service=web"}\n');

    expect(containers[0]?.serviceName).toBe("web");
    expect(containers[0]?.ports[0]).toMatchObject({ hostPort: "8080", containerPort: "80" });
  });

  it("parses docker inspect JSON", () => {
    const containers = parseDockerInspect(JSON.stringify([{
      Id: "abc",
      Name: "/stack-web-1",
      Config: {
        Image: "nginx:1.25",
        Labels: { "com.docker.compose.service": "web" }
      },
      HostConfig: { RestartPolicy: { Name: "unless-stopped" } },
      NetworkSettings: { Ports: { "80/tcp": [{ HostIp: "0.0.0.0", HostPort: "8080" }] } },
      Mounts: [{ Type: "volume", Name: "web-data", Destination: "/data" }]
    }]));

    expect(containers[0]?.name).toBe("stack-web-1");
    expect(containers[0]?.restartPolicy).toBe("unless-stopped");
    expect(containers[0]?.mounts[0]?.name).toBe("web-data");
  });

  it("parses docker volume JSONL", () => {
    const volumes = parseDockerVolumesJsonl('{"Name":"web-data","Driver":"local","Labels":"a=b"}\n');

    expect(volumes[0]).toMatchObject({ name: "web-data", driver: "local", labels: { a: "b" } });
  });
});
