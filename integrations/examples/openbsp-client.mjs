export class OpenBspError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message); this.name = "OpenBspError"; this.status = status; this.details = details;
  }
}
export function createOpenBspClient({ baseUrl, publishableKey, apiKey, fetchImpl = globalThis.fetch }) {
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch-compatible function is required.");
  if (!publishableKey || !apiKey) throw new TypeError("Both OpenBSP publishableKey and apiKey are required.");
  const base = new URL(baseUrl);
  if (base.protocol !== "https:" && base.hostname !== "localhost") throw new TypeError("OpenBSP baseUrl must use HTTPS (HTTP is allowed only for localhost).");
  if (base.username || base.password || base.search || base.hash) throw new TypeError("baseUrl must not contain credentials, query parameters, or a fragment.");
  async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
    if (typeof path !== "string" || (!path.startsWith("/rest/v1/") && !path.startsWith("/functions/v1/"))) throw new TypeError("Only OpenBSP REST v1 and Edge Function v1 paths are allowed.");
    const url = new URL(path, base);
    if (!url.pathname.startsWith("/rest/v1/") && !url.pathname.startsWith("/functions/v1/")) throw new TypeError("Resolved path escaped the OpenBSP API namespace.");
    if (url.origin !== base.origin) throw new TypeError("Cross-origin OpenBSP requests are not allowed.");
    const requestHeaders = new Headers(headers);
    // Normalize names to avoid case-variant header overrides.
    requestHeaders.set("apikey", publishableKey);
    requestHeaders.set("api-key", apiKey);
    if (!requestHeaders.has("accept")) requestHeaders.set("accept", "application/json");
    if (body !== undefined && !requestHeaders.has("content-type")) {
      requestHeaders.set("content-type", "application/json");
    }
    const response = await fetchImpl(url, {
      method,
      signal,
      redirect: "error",
      headers: requestHeaders,
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    if (!response.ok) {
      // Provider error bodies can contain customer data. Do not echo them.
      throw new OpenBspError("OpenBSP request failed with HTTP " + response.status, {
        status: response.status,
      });
    }
    const raw = await response.text();
    let data = null;
    if (raw) { try { data = JSON.parse(raw); } catch { data = raw; } }
    return { data, status: response.status, headers: response.headers };
  }
  function listMessages({ organizationId, conversationId, limit = 50, offset = 0 }) {
    if (!organizationId) throw new TypeError("organizationId is required.");
    const params = new URLSearchParams({ select: "*", organization_id: "eq." + organizationId, order: "timestamp.desc", limit: String(Math.max(1, Math.min(100, Number(limit) || 50))), offset: String(Math.max(0, Number(offset) || 0)) });
    if (conversationId) params.set("conversation_id", "eq." + conversationId);
    return request("/rest/v1/messages?" + params.toString());
  }
  function sendMessage({ organizationId, organizationAddress, conversationAddress, service = "whatsapp", content }) {
    if (!organizationId || !organizationAddress || !conversationAddress) throw new TypeError("organizationId, organizationAddress, and conversationAddress are required.");
    if (!["whatsapp", "instagram", "tiktok", "telegram", "slack"].includes(service)) throw new TypeError("Unsupported service identifier.");
    if (!content || typeof content !== "object" || Array.isArray(content)) throw new TypeError("content must be a message content object.");
    return request("/rest/v1/messages", { method: "POST", headers: { prefer: "return=representation" }, body: {
      organization_id: organizationId, organization_address: organizationAddress, conversation_address: conversationAddress, service, content
    } });
  }
  return Object.freeze({ request, listMessages, sendMessage });
}
