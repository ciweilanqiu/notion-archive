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
  const result = await client.listMessages({ organizationId: "org-1", conversationId: "conv-1" });
  assert.equal(result.data[0].id, "message-1");
  assert.equal(captured.options.headers.apikey, "public-test-key");
  assert.equal(captured.options.headers["api-key"], "secret-test-key");
  assert.equal(new URL(captured.url).searchParams.get("organization_id"), "eq.org-1");
  assert.equal(new URL(captured.url).searchParams.get("conversation_id"), "eq.conv-1");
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
    error instanceof OpenBspError && error.status === 403 && error.message === "Forbidden"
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
