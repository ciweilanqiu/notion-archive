import test from "node:test";
import assert from "node:assert/strict";
import { getService } from "./registry.mjs";
import { normalizeBaseUrl, probeService } from "./client.mjs";
import { probeFailureFixtures } from "./fixtures/probe-failures.mjs";

test("registry contains 15 unique upstream adapters", async () => {
  const { services } = await import("./registry.mjs");
  assert.equal(services.length, 15);
  assert.equal(new Set(services.map((service) => service.id)).size, 15);
  for (const service of services) {
    assert.match(service.repo, /^https:\/\/github\.com\//);
    assert.match(service.docs, /^https:\/\//);
  }
});

test("normalizes safe HTTPS origins and explicit localhost development URLs", () => {
  assert.equal(normalizeBaseUrl("https://example.com/"), "https://example.com");
  assert.equal(normalizeBaseUrl("http://localhost:3000/"), "http://localhost:3000");
  assert.equal(normalizeBaseUrl("http://127.0.0.1:3000/"), "http://127.0.0.1:3000");
  assert.equal(normalizeBaseUrl("http://[::1]:3000/"), "http://[::1]:3000");
});

test("rejects insecure remote URLs, credentials, and unsafe schemes", () => {
  assert.throws(() => normalizeBaseUrl("http://example.com"), /HTTPS/);
  assert.throws(() => normalizeBaseUrl("https://user:pass@example.com"), /credentials/);
  assert.throws(() => normalizeBaseUrl("https://example.com/?token=secret"), /query strings/);
  assert.throws(() => normalizeBaseUrl("javascript:alert(1)"), /HTTP\(S\)/);
});

test("blocks IP literals and private-network host suffixes outside localhost", () => {
  for (const url of [
    "https://10.0.0.8",
    "https://192.168.1.10",
    "https://169.254.169.254",
    "https://[fd00::1]",
    "https://[fe80::1]",
    "https://router.local",
    "https://db.internal",
    "https://service.home.arpa",
    "https://printer.lan"
  ]) assert.throws(() => normalizeBaseUrl(url), /IP-literal|Private and local/);
});

test("probe sends unauthenticated GET, blocks redirects, and reports success", async () => {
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
  assert.equal(observed.options.referrerPolicy, "no-referrer");
  assert.equal(observed.options.mode, "cors");
  assert.equal("Authorization" in observed.options.headers, false);
});

test("probe reports auth, rate-limit and upstream failures without retrying or reading bodies", async () => {
  for (const fixture of probeFailureFixtures) {
    let calls = 0;
    const result = await probeService(getService("grafana"), "https://grafana.example", {
      fetchImpl: async () => {
        calls++;
        return new Response(JSON.stringify({ token: "must-not-be-read", detail: "synthetic" }), {
          status: fixture.status,
          headers: { "content-type": "application/json" }
        });
      }
    });
    assert.equal(result.ok, false, fixture.name);
    assert.equal(result.status, fixture.status, fixture.name);
    assert.equal(result.message, fixture.message, fixture.name);
    assert.equal(calls, 1, fixture.name);
    assert.equal("body" in result, false, fixture.name);
    assert.equal(JSON.stringify(result).includes("must-not-be-read"), false, fixture.name);
  }
});

test("probe handles timeouts and non-probe integrations", async () => {
  const timed = await probeService(getService("ollama"), "https://ollama.example", {
    timeoutMs: 100,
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
  await assert.rejects(() => probeService(service, "https://grafana.example"), /same-origin absolute path/);
});

test("probe rejects malformed, protocol-relative, and dot-segment paths", async () => {
  for (const probe of [
    "http://attacker.example/health",
    "//attacker.example/health",
    "/api/../admin",
    "/api/%2e%2e/admin",
    "/api/%2E%2E/admin"
  ]) {
    const service = { ...getService("grafana"), probe };
    await assert.rejects(() => probeService(service, "https://grafana.example"), /same-origin absolute path|dot segments/);
  }
});

test("probe does not follow redirects or send browser credentials", async () => {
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

test("probe timeout is bounded and invalid timeout values are rejected", async () => {
  for (const timeoutMs of [0, 99, 30001, 1.5, NaN]) {
    await assert.rejects(() => probeService(getService("grafana"), "https://grafana.example", { timeoutMs }), /timeoutMs/);
  }
});

test("DNS rebinding is explicitly outside browser-side guarantees", async () => {
  // Browser Fetch exposes neither DNS answers nor an API to pin a resolved IP.
  // A browser-side probe cannot guarantee that a hostname won't rebind to a
  // private destination. Production server probes must resolve, validate, pin
  // and revalidate addresses at connection time.
  assert.throws(() => normalizeBaseUrl("https://10.0.0.7"), /IP-literal/);
  assert.equal(normalizeBaseUrl("https://public-service.example"), "https://public-service.example");
});
