import { Webhook } from "npm:standardwebhooks@1.0.0";

const secret = Deno.env.get("OPENBSP_WEBHOOK_SIGNING_SECRET");
if (!secret) throw new Error("OPENBSP_WEBHOOK_SIGNING_SECRET is required.");

const verifier = new Webhook(secret);

Deno.serve(async request => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Always verify the signature against the raw request body.
  const rawBody = await request.text();
  try {
    const event = verifier.verify(rawBody, request.headers);
    if (!event || typeof event !== "object" ||
        typeof event.id !== "string" ||
        typeof event.entity !== "string" ||
        typeof event.action !== "string") {
      return Response.json({ error: "Invalid webhook event envelope" }, { status: 400 });
    }

    // Verification-only example. It deliberately does not infer inbound vs
    // organization-authored messages from sender_address and performs no
    // messaging side effects. A real consumer must inspect the pinned event
    // schema, deduplicate event.id durably, authorize the tenant and use one
    // approved responder per conversation before dispatching any action.
    return Response.json({ accepted: true, verified: true });
  } catch {
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }
});
