import test from "node:test";
import assert from "node:assert/strict";
import { getService } from "./registry.mjs";
import { normalizeBaseUrl, probeService } from "./client.mjs";

test("registry contains 15 unique upstream adapters", async () => {
  const { services } = await import("./registry.mjs");
  assert.equal(services.length, 15);
  assert.equal(new Set(services.map((service) => service.id)).size, 15);
  for (const service of services) {
    assert.match(service.repo, /^https:\/\/github\.com\//);
    assert.match(service.docs, /^https:\/\//);
  }
});

test("normalizes safe HTTPS origins", () => {
  assert.equal(normalizeBaseUrl("https://example.com/"), "https://example.com");
  assert.equal(normalizeBaseUrl("http://localhost:3000/"), "http://localhost:3000");
});

test("rejects insecure remote URLs and embedded credentials", () => {
  assert.throws(() => normalizeBaseUrl("http://example.com"), /HTTPS/);
  assert.throws(() => normalizeBaseUrl("https://user:pass@example.com"), /credentials/);
  assert.throws(() => normalizeBaseUrl("https://example.com/?token=secret"), /query strings/);
  assert.throws(() => normalizeBaseUrl("javascript:alert(1)"), /HTTP\(S\)/);
});

test("probe sends unauthenticated GET and reports success", async () => {
  const service = getService("grafana");
  let observed;
  const result = await probeService(service, "https://grafana.example", {
    fetchImpl: async (url, options) => {
      observed = { url: String(url), options };
      return { ok: true, status: 200 };
    }
  });
  assert.equal(result.ok, true);
  assert.equal(observed.url, "https://grafana.example/api/health");
  assert.equal(observed.options.method, "GET");
  assert.equal(observed.options.credentials, "omit");
  assert.equal(observed.options.redirect, "error");
  assert.equal("Authorization" in observed.options.headers, false);
});

test("probe handles timeouts and non-probe integrations", async () => {
  const timed = await probeService(getService("ollama"), "https://ollama.example", {
    timeoutMs: 1,
    fetchImpl: (_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
    })
  });
  assert.equal(timed.status, "unreachable");
  const unsupported = await probeService(getService("mermaid"), "https://example.com");
  assert.equal(unsupported.status, "unsupported");
});


test("probe rejects a service endpoint that escapes its configured origin", async () => {
  const service = { ...getService("grafana"), probe: "https://attacker.example/collect" };
  await assert.rejects(
    () => probeService(service, "https://grafana.example"),
    /same-origin absolute path/
  );
});

test("probe rejects malformed and protocol-relative endpoints", async () => {
  for (const probe of ["http://attacker.example/health", "//attacker.example/health"]) {
    const service = { ...getService("grafana"), probe };
    await assert.rejects(
      () => probeService(service, "https://grafana.example"),
      /same-origin absolute path/
    );
  }
});

test("probe does not follow redirects and never sends browser credentials", async () => {
  let observed;
  const result = await probeService(getService("grafana"), "https://grafana.example", {
    fetchImpl: async (_url, options) => {
      observed = options;
      throw new TypeError("redirect blocked");
    }
  });
  assert.equal(result.ok, false);
  assert.equal(result.status, "unreachable");
  assert.equal(observed.redirect, "error");
  assert.equal(observed.credentials, "omit");
  assert.equal(observed.cache, "no-store");
});
