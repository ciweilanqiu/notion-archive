import { assertEquals, assertStringIncludes } from "jsr:@std/assert";
import { runOpenBspReadiness } from "../openbsp-readiness.ts";

Deno.test("readiness rejects missing configuration without making a request", async () => {
  let called = false;
  const result = await runOpenBspReadiness({}, async () => {
    called = true;
    return new Response("[]");
  });
  assertEquals(result.configured, false);
  assertEquals(result.reachable, false);
  assertEquals(called, false);
  assertStringIncludes(result.message, "OPENBSP_API_KEY");
});

Deno.test("readiness uses GET and the documented OpenBSP headers", async () => {
  let requestUrl = "";
  let requestInit: RequestInit | undefined;
  const result = await runOpenBspReadiness({
    supabaseUrl: "https://demo.supabase.co",
    publishableKey: "public-example",
    apiKey: "secret-example",
  }, async (input, init) => {
    requestUrl = String(input);
    requestInit = init;
    return new Response("[]", { status: 200, headers: { "content-type": "application/json" } });
  });

  assertEquals(requestUrl, "https://demo.supabase.co/rest/v1/organizations?select=id&limit=1");
  assertEquals(requestInit?.method, "GET");
  const headers = new Headers(requestInit?.headers);
  assertEquals(headers.get("apikey"), "public-example");
  assertEquals(headers.get("api-key"), "secret-example");
  assertEquals(result.configured, true);
  assertEquals(result.reachable, true);
  assertEquals(result.status, 200);
});

Deno.test("readiness refuses insecure remote project URLs", async () => {
  const result = await runOpenBspReadiness({
    supabaseUrl: "http://example.com",
    publishableKey: "public",
    apiKey: "secret",
  }, async () => new Response("[]"));
  assertEquals(result.configured, false);
  assertStringIncludes(result.message, "HTTPS");
});

Deno.test("readiness sanitizes authorization failures and never echoes keys", async () => {
  const result = await runOpenBspReadiness({
    supabaseUrl: "https://demo.supabase.co",
    publishableKey: "public-secret-check",
    apiKey: "private-secret-check",
  }, async () => new Response("private-secret-check", { status: 401 }));
  assertEquals(result.status, 401);
  assertEquals(result.reachable, false);
  assertStringIncludes(result.message, "Authentication failed");
  if (result.message.includes("private-secret-check") || result.message.includes("public-secret-check")) {
    throw new Error("Readiness output must never expose configured keys.");
  }
});

Deno.test("readiness sanitizes network errors", async () => {
  const result = await runOpenBspReadiness({
    supabaseUrl: "https://demo.supabase.co",
    publishableKey: "public",
    apiKey: "secret",
  }, async () => {
    throw new Error("network failure including secret");
  });
  assertEquals(result.reachable, false);
  assertStringIncludes(result.message, "could not be reached");
  assertEquals(result.message.includes("secret"), false);
});
