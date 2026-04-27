import { describe, expect, it } from "vitest";
import { parseCompose } from "../src/parser.js";

describe("parseCompose", () => {
  it("parses services, ports, restart policies, and named volumes", () => {
    const compose = parseCompose(`
services:
  web:
    image: nginx:1.25
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - web-data:/usr/share/nginx/html
volumes:
  web-data:
`);

    expect(compose.serviceNames).toEqual(["web"]);
    expect(compose.services[0]?.ports[0]).toMatchObject({
      hostIp: "127.0.0.1",
      published: "8080",
      target: "80",
      protocol: "tcp"
    });
    expect(compose.volumes).toContain("web-data");
  });
});
