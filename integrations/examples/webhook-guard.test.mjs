import test from "node:test";
import assert from "node:assert/strict";
import { verifyStandardWebhook, WebhookVerificationError, claimWebhookEvent, deliverWithRetry, WebhookDeliveryError, sanitizeWebhookLog } from "./webhook-guard.mjs";

const secretBytes = Uint8Array.from({ length: 32 }, (_, index) => index + 1);
const secret = "whsec_" + btoa(String.fromCharCode(...secretBytes));
const now = 1_800_000_000_000;
const payload = JSON.stringify({ id: "evt_test_1", type: "message.created", data: { text: "synthetic" } });
async function signedHeaders(body = payload, timestamp = String(now / 1000), id = "evt_123") {
  const key = await crypto.subtle.importKey("raw", secretBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${timestamp}.${body}`)));
  return new Headers({ "webhook-id": id, "webhook-timestamp": timestamp, "webhook-signature": `v1,${btoa(String.fromCharCode(...signature))}` });
}

test("accepts a valid Standard Webhooks signature and parses only after verification", async () => {
  const headers = await signedHeaders();
  const result = await verifyStandardWebhook({ payload, headers, secret, now });
  assert.equal(result.id, "evt_123");
  assert.equal(result.event.type, "message.created");
});

test("rejects tampered body and missing signature", async () => {
  const headers = await signedHeaders();
  await assert.rejects(verifyStandardWebhook({ payload: payload + " ", headers, secret, now }), error => error instanceof WebhookVerificationError && error.code === "signature_mismatch");
  await assert.rejects(verifyStandardWebhook({ payload, headers: new Headers(), secret, now }), error => error.code === "missing_headers");
});

test("rejects stale and future timestamps", async () => {
  const stale = await signedHeaders(payload, String(now / 1000 - 301));
  const future = await signedHeaders(payload, String(now / 1000 + 301));
  for (const headers of [stale, future]) await assert.rejects(verifyStandardWebhook({ payload, headers, secret, now }), error => error.code === "timestamp_out_of_tolerance");
});

test("rejects malformed signed JSON and malformed secrets", async () => {
  const raw = "{";
  const headers = await signedHeaders(raw);
  await assert.rejects(verifyStandardWebhook({ payload: raw, headers, secret, now }), error => error.code === "malformed_json");
  await assert.rejects(verifyStandardWebhook({ payload, headers: await signedHeaders(), secret: "bad", now }), TypeError);
});

test("uses the durable store's atomic claim to suppress duplicate events", async () => {
  const keys = new Set();
  const store = { async insertIfAbsent(key) { if (keys.has(key)) return false; keys.add(key); return true; } };
  assert.equal(await claimWebhookEvent(store, "evt_1", { now }), true);
  assert.equal(await claimWebhookEvent(store, "evt_1", { now }), false);
  await assert.rejects(claimWebhookEvent(new Map(), "evt_2"), TypeError);
});

test("retries transient delivery errors with bounded backoff and succeeds", async () => {
  let calls = 0;
  const waits = [];
  const result = await deliverWithRetry("https://receiver.example/webhook", { method: "POST" }, {
    allowedHosts: ["receiver.example"],
    fetchImpl: async () => new Response(null, { status: ++calls < 3 ? 503 : 204 }),
    sleep: async ms => waits.push(ms),
  });
  assert.deepEqual(result, { status: 204, attempts: 3 });
  assert.deepEqual(waits, [250, 500]);
});

test("does not retry permanent 4xx failures", async () => {
  let calls = 0;
  await assert.rejects(deliverWithRetry("https://receiver.example/webhook", {}, { allowedHosts: ["receiver.example"], fetchImpl: async () => { calls++; return new Response("", { status: 403 }); }, sleep: async () => {} }), error => error instanceof WebhookDeliveryError && error.status === 403 && error.attempts === 1);
  assert.equal(calls, 1);
});

test("aborts timed-out attempts and retries within the attempt budget", async () => {
  let calls = 0;
  const result = await deliverWithRetry("https://receiver.example/webhook", {}, {
    allowedHosts: ["receiver.example"],
    timeoutMs: 100,
    fetchImpl: (_url, options) => new Promise((resolve, reject) => {
      calls++;
      options.signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
      if (calls === 2) resolve(new Response("ok", { status: 200 }));
    }),
    sleep: async () => {},
  });
  assert.equal(result.attempts, 2);
  assert.equal(calls, 2);
});

test("rejects server-side delivery to unlisted hosts and unsafe URLs", async () => {
  const fetchImpl = async () => new Response("ok");
  await assert.rejects(deliverWithRetry("https://unlisted.example/webhook", {}, { allowedHosts: ["receiver.example"], fetchImpl }), TypeError);
  await assert.rejects(deliverWithRetry("http://receiver.example/webhook", {}, { allowedHosts: ["receiver.example"], fetchImpl }), TypeError);
  await assert.rejects(deliverWithRetry("https://user:pass@receiver.example/webhook", {}, { allowedHosts: ["receiver.example"], fetchImpl }), TypeError);
});

test("sanitizes operational logs and excludes payload or credentials", () => {
  const log = sanitizeWebhookLog({ category: "signature_invalid", status: 401, attempt: 2, durationMs: 13.4, body: payload, token: secret });
  assert.deepEqual(log, { category: "signature_invalid", status: 401, attempt: 2, durationMs: 13 });
  assert.equal(JSON.stringify(log).includes("synthetic"), false);
  assert.equal(JSON.stringify(log).includes("whsec_"), false);
});
