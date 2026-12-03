import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { connectionConfig } from "@/lib/db";

// node-postgres merges the parsed URL over the config, so this is what a real client would end up using.
const ConnectionParameters = createRequire(import.meta.url)("pg/lib/connection-parameters");
const effectiveSsl = (cfg: object) => new ConnectionParameters(cfg).ssl;

const URL_WITH_SSLMODE = "postgresql://app.ref:secret@pooler.example.com:6543/postgres?sslmode=verify-full&application_name=web";
const PEM = "-----BEGIN CERTIFICATE-----\nMIIBfake\n-----END CERTIFICATE-----";

describe("database connection config", () => {
  it("uses the URL unchanged when no CA certificate is configured", () => {
    expect(connectionConfig(URL_WITH_SSLMODE, undefined)).toEqual({ connectionString: URL_WITH_SSLMODE });
    expect(connectionConfig(URL_WITH_SSLMODE, "   ")).toEqual({ connectionString: URL_WITH_SSLMODE });
  });

  it("verifies against the given CA, and the URL's sslmode can no longer override it", () => {
    const cfg = connectionConfig(URL_WITH_SSLMODE, PEM);
    expect(cfg.ssl).toEqual({ ca: PEM, rejectUnauthorized: true });
    expect(cfg.connectionString).not.toContain("sslmode");
    expect(cfg.connectionString).toContain("application_name=web");
    expect(effectiveSsl(cfg)).toEqual({ ca: PEM, rejectUnauthorized: true });
  });

  it("accepts a certificate stored on one line with literal \\n", () => {
    const cfg = connectionConfig(URL_WITH_SSLMODE, PEM.replace(/\n/g, "\\n"));
    expect(cfg.ssl).toEqual({ ca: PEM, rejectUnauthorized: true });
  });

  it("keeps credentials and host intact when rewriting the URL", () => {
    const params = new ConnectionParameters(connectionConfig(URL_WITH_SSLMODE, PEM));
    expect([params.user, params.password, params.host, params.port, params.database]).toEqual(["app.ref", "secret", "pooler.example.com", 6543, "postgres"]);
  });
});
