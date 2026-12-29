import { Webhook } from "npm:standardwebhooks@1.0.0";
const secret = Deno.env.get("OPENBSP_WEBHOOK_SIGNING_SECRET");
if (!secret) throw new Error("OPENBSP_WEBHOOK_SIGNING_SECRET is required.");
const verifier = new Webhook(secret);
Deno.serve(async request => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const rawBody = await request.text();
  try {
    const event = verifier.verify(rawBody, request.headers);
    if (event?.entity !== "messages" || event?.action !== "insert" || !event?.data) return Response.json({ accepted: true, ignored: true });
    if (!event.data.sender_address) return Response.json({ accepted: true, ignored: true });
    // Hand off to a queue or a single-writer responder after deduplication by event.id.
    console.log("Verified inbound message event:", event.id);
    return Response.json({ accepted: true });
  } catch {
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }
});
