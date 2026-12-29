const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".lan", ".home", ".home.arpa", ".onion"];

function isIpLiteral(hostname) {
  const host = hostname.toLowerCase();
  if (host.startsWith("[") && host.endsWith("]")) return true;
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host);
}

function validateProbeHost(url) {
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (LOCAL_HOSTS.has(url.hostname.toLowerCase())) return;
  if (isIpLiteral(url.hostname)) throw new TypeError("Use a DNS hostname for remote services; IP-literal targets are blocked.");
  if (BLOCKED_SUFFIXES.some(suffix => hostname.endsWith(suffix))) {
    throw new TypeError("Private and local network hostnames are not allowed for remote probes.");
  }
}

export function normalizeBaseUrl(input) {
  let url;
  try { url = new URL(String(input).trim()); } catch { throw new TypeError("Enter a valid service URL."); }
  if (!["https:", "http:"].includes(url.protocol)) throw new TypeError("Only HTTP(S) service URLs are supported.");
  if (url.protocol !== "https:" && !LOCAL_HOSTS.has(url.hostname.toLowerCase())) throw new TypeError("Use HTTPS for non-local services.");
  if (url.username || url.password || url.search || url.hash) throw new TypeError("Do not include credentials, query strings, or fragments in the service URL.");
  validateProbeHost(url);
  url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString().replace(/\/$/, "");
}

export async function probeService(service, baseUrl, { fetchImpl = fetch, timeoutMs = 5000 } = {}) {
  if (!service || service.mode !== "http-probe" || !service.probe) {
    return { ok: false, status: "unsupported", message: "This service uses a link, package, or export integration rather than an HTTP health probe." };
  }
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch-compatible function is required.");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 30000) {
    throw new RangeError("timeoutMs must be an integer between 100 and 30000.");
  }
  const base = normalizeBaseUrl(baseUrl);
  if (typeof service.probe !== "string" || !service.probe.startsWith("/") ||
      service.probe.startsWith("//") || /[?#\\\\]/.test(service.probe)) {
    throw new TypeError("Probe must be a same-origin absolute path without query strings or fragments.");
  }
  let decodedPath;
  try { decodedPath = decodeURIComponent(service.probe); } catch { throw new TypeError("Probe path contains invalid encoding."); }
  if (decodedPath.split("/").some(segment => segment === "." || segment === "..")) {
    throw new TypeError("Probe path must not contain dot segments.");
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
      referrerPolicy: "no-referrer",
      mode: "cors",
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
