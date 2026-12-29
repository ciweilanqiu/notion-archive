import test from "node:test";
import assert from "node:assert/strict";
import { createOpenBspClient, OpenBspError } from "./openbsp-client.mjs";

const config = {
  baseUrl: "https://example.supabase.co",
  publishableKey: "public-test-key",
  apiKey: "secret-test-key"
};

test("sends authentication headers without exposing credentials in URL", async () => {
  let captured;
  const client = createOpenBspClient({
    ...config,
    fetchImpl: async (url, options) => {
      captured = { url: String(url), options };
      return new Response('[{"id":"message-1"}]', { status: 200 });
    }
  });
  const result = await client.request("/rest/v1/messages", { headers: { apikey: "attacker", "api-key": "attacker", "Api-Key": "case-variant-attacker" } });
  assert.equal(result.data[0].id, "message-1");
  const actualHeaders = new Headers(captured.options.headers);
  assert.equal(actualHeaders.get("apikey"), "public-test-key");
  assert.equal(actualHeaders.get("api-key"), "secret-test-key");
  assert.equal(captured.options.redirect, "error");
  assert.equal(new URL(captured.url).searchParams.has("api-key"), false);
});

test("sends a validated message through PostgREST", async () => {
  let captured;
  const client = createOpenBspClient({
    ...config,
    fetchImpl: async (url, options) => {
      captured = { url: String(url), options };
      return new Response('{"id":"new-message"}', { status: 201 });
    }
  });
  await client.sendMessage({
    organizationId: "org-1",
    organizationAddress: "phone-id",
    conversationAddress: "628000000000",
    service: "whatsapp",
    content: { version: "1", type: "text", kind: "text", text: "Test only" }
  });
  assert.equal(new URL(captured.url).pathname, "/rest/v1/messages");
  assert.equal(captured.options.method, "POST");
  assert.equal(JSON.parse(captured.options.body).service, "whatsapp");
});

test("surfaces structured API errors", async () => {
  const client = createOpenBspClient({
    ...config,
    fetchImpl: async () => new Response('{"message":"Forbidden"}', { status: 403 })
  });
  await assert.rejects(client.request("/rest/v1/messages"), error =>
    error instanceof OpenBspError && error.status === 403 &&
    error.message === "OpenBSP request failed with HTTP 403" &&
    error.details === null &&
    !error.message.includes("private-content")
  );
});

test("rejects unsafe URLs, normalized paths, and services", async () => {
  assert.throws(() => createOpenBspClient({ ...config, baseUrl: "http://api.example.com" }), TypeError);
  const client = createOpenBspClient({ ...config, fetchImpl: async () => new Response("[]") });
  await assert.rejects(client.request("https://attacker.example/rest/v1/messages"), TypeError);
  await assert.rejects(client.request("/rest/v1/../admin/secrets"), TypeError);
  await assert.rejects(client.request("/admin/secrets"), TypeError);
  assert.throws(() => client.sendMessage({
    organizationId: "o", organizationAddress: "a", conversationAddress: "b",
    service: "unknown", content: { text: "no" }
  }), TypeError);
});

test("sanitizes provider failures and case-insensitive API key headers", async () => {
  let captured;
  const client = createOpenBspClient({
    ...config,
    fetchImpl: async (_url, options) => {
      captured = options;
      return new Response('{"message":"invalid token","access_token":"never-log-this"}', { status: 401 });
    }
  });
  await assert.rejects(client.request("/rest/v1/messages", {
    headers: { "Api-Key": "attacker-case-variant", "APIKEY": "other-attacker" }
  }), error => {
    assert.ok(error instanceof OpenBspError);
    assert.equal(error.status, 401);
    assert.equal(error.details, null);
    assert.equal(error.message.includes("never-log-this"), false);
    assert.equal(error.message.includes("invalid token"), false);
    return true;
  });
  const headers = new Headers(captured.headers);
  assert.equal(headers.get("api-key"), "secret-test-key");
  assert.equal(headers.get("apikey"), "public-test-key");
  assert.equal(captured.redirect, "error");
});
