const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function normalizeBaseUrl(input) {
  let url;
  try { url = new URL(String(input).trim()); } catch { throw new TypeError("Enter a valid service URL."); }
  if (!["https:", "http:"].includes(url.protocol)) throw new TypeError("Only HTTP(S) service URLs are supported.");
  if (url.protocol !== "https:" && !LOCAL_HOSTS.has(url.hostname)) throw new TypeError("Use HTTPS for non-local services.");
  if (url.username || url.password || url.search || url.hash) throw new TypeError("Do not include credentials, query strings, or fragments in the service URL.");
  url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString().replace(/\/$/, "");
}

export async function probeService(service, baseUrl, { fetchImpl = fetch, timeoutMs = 5000 } = {}) {
  if (!service || service.mode !== "http-probe" || !service.probe) {
    return { ok: false, status: "unsupported", message: "This service uses a link, package, or export integration rather than an HTTP health probe." };
  }
  const base = normalizeBaseUrl(baseUrl);
  if (typeof service.probe !== "string" || !service.probe.startsWith("/") ||
      service.probe.startsWith("//") || /[?#\\\\]/.test(service.probe)) {
    throw new TypeError("Probe must be a same-origin absolute path without query strings or fragments.");
  }
  const endpoint = new URL(service.probe.replace(/^\/+/, ""), base.endsWith("/") ? base : base + "/");
  if (endpoint.origin !== new URL(base).origin) throw new TypeError("Probe endpoint must remain on the configured origin.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: controller.signal
    });
    return {
      ok: response.ok,
      status: response.status,
      message: response.ok ? "Endpoint responded successfully." : `Endpoint returned HTTP ${response.status}.`
    };
  } catch (error) {
    const message = error?.name === "AbortError" ? "Health check timed out." : "Connection blocked or unavailable (CORS, network, TLS, or service configuration).";
    return { ok: false, status: "unreachable", message };
  } finally {
    clearTimeout(timer);
  }
}
