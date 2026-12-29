const encoder = new TextEncoder();

function decodeBase64(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function equalBytes(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left[index] ^ right[index];
  return difference === 0;
}

export class WebhookVerificationError extends Error {
  constructor(code) {
    super("Webhook verification failed: " + code);
    this.name = "WebhookVerificationError";
    this.code = code;
  }
}

export async function verifyStandardWebhook({ payload, headers, secret, now = Date.now(), toleranceSeconds = 300 }) {
  if (typeof payload !== "string") throw new TypeError("payload must be the exact raw request body string.");
  if (!headers || typeof headers.get !== "function") throw new TypeError("headers must be a Headers-compatible object.");
  if (typeof secret !== "string" || !secret.startsWith("whsec_")) throw new TypeError("A Standard Webhooks whsec_ secret is required.");
  if (!Number.isFinite(toleranceSeconds) || toleranceSeconds < 1 || toleranceSeconds > 3600) throw new RangeError("toleranceSeconds must be between 1 and 3600.");

  const id = headers.get("webhook-id");
  const timestampText = headers.get("webhook-timestamp");
  const signatures = headers.get("webhook-signature");
  if (!id || !timestampText || !signatures) throw new WebhookVerificationError("missing_headers");
  if (!/^[-A-Za-z0-9_:.]{1,200}$/.test(id)) throw new WebhookVerificationError("invalid_id");
  if (!/^\d{1,12}$/.test(timestampText)) throw new WebhookVerificationError("invalid_timestamp");

  const timestamp = Number(timestampText);
  if (Math.abs(now / 1000 - timestamp) > toleranceSeconds) throw new WebhookVerificationError("timestamp_out_of_tolerance");

  let keyBytes;
  try { keyBytes = decodeBase64(secret.slice(6)); } catch { throw new WebhookVerificationError("invalid_secret"); }
  if (!keyBytes.length) throw new WebhookVerificationError("invalid_secret");

  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signedContent = encoder.encode(id + "." + timestampText + "." + payload);
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, signedContent));
  const candidates = signatures.split(/\s+/).filter(Boolean).map(value => value.split(",")).filter(parts => parts.length === 2 && parts[0] === "v1").map(parts => {
    try { return decodeBase64(parts[1]); } catch { return new Uint8Array(); }
  });
  if (!candidates.some(candidate => equalBytes(expected, candidate))) throw new WebhookVerificationError("signature_mismatch");

  let event;
  try { event = JSON.parse(payload); } catch { throw new WebhookVerificationError("malformed_json"); }
  if (!event || typeof event !== "object" || Array.isArray(event)) throw new WebhookVerificationError("invalid_event");
  return Object.freeze({ id, timestamp, event });
}

export async function claimWebhookEvent(store, eventId, { now = Date.now(), ttlSeconds = 86400 } = {}) {
  if (!store || typeof store.insertIfAbsent !== "function") throw new TypeError("A durable store with atomic insertIfAbsent(key, expiresAt) is required.");
  if (typeof eventId !== "string" || !eventId) throw new TypeError("eventId is required.");
  if (!Number.isInteger(ttlSeconds) || ttlSeconds < 60 || ttlSeconds > 604800) throw new RangeError("ttlSeconds must be between 60 and 604800.");
  return Boolean(await store.insertIfAbsent("openbsp:webhook:" + eventId, now + ttlSeconds * 1000));
}

export class WebhookDeliveryError extends Error {
  constructor(message, { status = 0, attempts = 0 } = {}) {
    super(message);
    this.name = "WebhookDeliveryError";
    this.status = status;
    this.attempts = attempts;
  }
}

export async function deliverWithRetry(url, init = {}, {
  fetchImpl = globalThis.fetch,
  allowedHosts = [],
  maxAttempts = 3,
  timeoutMs = 8000,
  baseDelayMs = 250,
  maxDelayMs = 4000,
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
} = {}) {
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch-compatible function is required.");
  if (!Array.isArray(allowedHosts) || allowedHosts.length === 0 || allowedHosts.some(host => typeof host !== "string" || !/^[a-z0-9.-]+$/i.test(host))) throw new TypeError("An exact allowedHosts list is required for server-side delivery.");
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 5) throw new RangeError("maxAttempts must be between 1 and 5.");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 30000) throw new RangeError("timeoutMs must be between 100 and 30000.");
  if (!Number.isInteger(baseDelayMs) || baseDelayMs < 0 || !Number.isInteger(maxDelayMs) || maxDelayMs < baseDelayMs) throw new RangeError("Retry delays must be non-negative integers with maxDelayMs >= baseDelayMs.");
  const target = new URL(url);
  if (target.protocol !== "https:" || target.port && target.port !== "443") throw new TypeError("Webhook delivery requires HTTPS on the standard port.");
  if (target.username || target.password) throw new TypeError("Webhook URL must not contain credentials.");
  if (!allowedHosts.map(host => host.toLowerCase()).includes(target.hostname.toLowerCase())) throw new TypeError("Webhook destination host is not allow-listed.");

  let lastStatus = 0;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(target, { ...init, redirect: "error", signal: controller.signal });
      lastStatus = response.status;
      if (response.ok) return Object.freeze({ status: response.status, attempts: attempt });
      const retryable = response.status === 408 || response.status === 425 || response.status === 429 || response.status >= 500;
      if (!retryable || attempt === maxAttempts) throw new WebhookDeliveryError("Webhook delivery failed.", { status: response.status, attempts: attempt });
    } catch (error) {
      if (error instanceof WebhookDeliveryError) throw error;
      if (attempt === maxAttempts) throw new WebhookDeliveryError("Webhook delivery failed.", { status: lastStatus, attempts: attempt });
    } finally {
      clearTimeout(timeout);
    }
    await sleep(Math.min(maxDelayMs, baseDelayMs * (2 ** (attempt - 1))));
  }
  throw new WebhookDeliveryError("Webhook delivery failed.", { status: lastStatus, attempts: maxAttempts });
}

export function sanitizeWebhookLog({ category, status, attempt, durationMs } = {}) {
  const safeCategory = typeof category === "string" && /^[a-z_]{1,48}$/.test(category) ? category : "webhook_event";
  const safeStatus = Number.isInteger(status) && status >= 100 && status <= 599 ? status : undefined;
  const safeAttempt = Number.isInteger(attempt) && attempt >= 1 && attempt <= 5 ? attempt : undefined;
  const safeDuration = Number.isFinite(durationMs) && durationMs >= 0 ? Math.min(Math.round(durationMs), 300000) : undefined;
  return Object.freeze({ category: safeCategory, ...(safeStatus === undefined ? {} : { status: safeStatus }), ...(safeAttempt === undefined ? {} : { attempt: safeAttempt }), ...(safeDuration === undefined ? {} : { durationMs: safeDuration }) });
}
