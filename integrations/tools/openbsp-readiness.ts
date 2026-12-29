export type OpenBspConfig = {
  supabaseUrl?: string;
  publishableKey?: string;
  apiKey?: string;
};

export type OpenBspReadinessResult = {
  configured: boolean;
  reachable: boolean;
  status?: number;
  message: string;
  elapsedMs?: number;
};

type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;

const safeMessage = (status: number): string => {
  if (status === 401) return "Authentication failed. Check the API key and publishable key.";
  if (status === 403) return "The key was recognized, but this endpoint is not authorized for it.";
  if (status === 404) return "The REST endpoint was not found. Check the Supabase project URL and API deployment.";
  if (status === 429) return "The service rate-limited the diagnostic request.";
  if (status >= 500) return "The upstream service returned a server error.";
  return status >= 200 && status < 300 ? "OpenBSP REST endpoint responded successfully." : "The upstream service returned a non-success status.";
};

export async function runOpenBspReadiness(
  config: OpenBspConfig,
  fetcher: FetchLike = fetch,
): Promise<OpenBspReadinessResult> {
  const supabaseUrl = config.supabaseUrl?.trim();
  const publishableKey = config.publishableKey?.trim();
  const apiKey = config.apiKey?.trim();

  if (!supabaseUrl || !publishableKey || !apiKey) {
    return {
      configured: false,
      reachable: false,
      message: "Set OPENBSP_SUPABASE_URL, OPENBSP_PUBLISHABLE_KEY and OPENBSP_API_KEY.",
    };
  }

  let endpoint: URL;
  try {
    const base = new URL(supabaseUrl);
    const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    if (base.protocol !== "https:" && !(localHost && base.protocol === "http:")) {
      return { configured: false, reachable: false, message: "Use HTTPS for remote projects; HTTP is allowed only for localhost." };
    }
    endpoint = new URL("/rest/v1/organizations?select=id&limit=1", base);
  } catch {
    return { configured: false, reachable: false, message: "OPENBSP_SUPABASE_URL is not a valid URL." };
  }

  const startedAt = Date.now();
  try {
    const response = await fetcher(endpoint, {
      method: "GET",
      headers: {
        apikey: publishableKey,
        "api-key": apiKey,
        accept: "application/json",
      },
      signal: AbortSignal.timeout(10_000),
    });

    return {
      configured: true,
      reachable: response.ok,
      status: response.status,
      message: safeMessage(response.status),
      elapsedMs: Date.now() - startedAt,
    };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return {
      configured: true,
      reachable: false,
      message: timedOut ? "The readiness request timed out after 10 seconds." : "The endpoint could not be reached. Check network access and the project URL.",
      elapsedMs: Date.now() - startedAt,
    };
  }
}

if (import.meta.main) {
  const result = await runOpenBspReadiness({
    supabaseUrl: Deno.env.get("OPENBSP_SUPABASE_URL"),
    publishableKey: Deno.env.get("OPENBSP_PUBLISHABLE_KEY"),
    apiKey: Deno.env.get("OPENBSP_API_KEY"),
  });
  console.log(JSON.stringify(result, null, 2));
  if (!result.reachable) Deno.exit(1);
}
