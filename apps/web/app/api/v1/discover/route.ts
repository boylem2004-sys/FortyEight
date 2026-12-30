import { createHash } from "node:crypto";
import { INTERESTS, EVENT_TYPES, savePlanRequestSchema, SERVICE_AREA } from "@fortyeight/core";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { change, view, type Round } from "@/lib/discovery";

const requestSchema = z.object({
  action: z.enum(["create", "join", "read", "submit", "end"]),
  id: z.uuid(),
  secret: z.uuid().optional(),
  name: z.string().trim().min(1).max(32).optional(),
  votes: z.array(z.boolean()).max(11).optional(),
  plan: savePlanRequestSchema.optional(),
});

function error(message: string, status = 400) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const token = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const unavailable = () => error("Shared rounds are unavailable. Try again later.", 503);
  if (!url || !token) return unavailable();
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return error("Expected JSON.");
  const body = await request.text();
  if (body.length > 64000) return error("Round too large.", 413);
  const parsed = requestSchema.safeParse(await new Response(body).json().catch(() => null));
  if (!parsed.success) return error("Invalid round or display name.");
  const { id, action, name, secret, votes, plan } = parsed.data;
  const key = secret ? createHash("sha256").update(secret).digest("hex") : "";
  const db = createClient(url, token, { auth: { persistSession: false } });
  const table = () => db.from("discovery_rounds");
  const now = new Date().toISOString();
  if (action === "create") {
    if (
      !plan ||
      !key ||
      !name ||
      !plan.items.length ||
      plan.items.length > 11 ||
      new Set(plan.items.map((i) => i.id)).size !== plan.items.length
    )
      return error("Invalid deck.");
    // Keep private answers, original identifiers and timeline out of the invite.
    const payload: Round = {
      plan: {
        ...plan,
        id: crypto.randomUUID(),
        timeline: [],
        location: { ...SERVICE_AREA.location, approximate: false },
        input: {
          ...plan.input,
          preferences: {
            ...SERVICE_AREA,
            groupSize: 1,
            interests: [...INTERESTS],
            interestsFreeform: "",
            eventTypes: [...EVENT_TYPES],
            budget: { minCents: 0, maxCents: null },
          },
        },
      },
      players: [{ name, key }],
      closed: false,
    };
    await table().delete().lte("expires_at", now);
    const result = await table().insert({ id, payload });
    if (result.error) return unavailable();
    return Response.json(view(payload, key, 0));
  }
  // Compare and swap so simultaneous joins and ballots cannot overwrite each other.
  for (let attempt = 0; attempt < 6; attempt++) {
    const { data, error: failure } = await table()
      .select("payload, revision")
      .eq("id", id)
      .gt("expires_at", now)
      .maybeSingle();
    if (failure) return unavailable();
    if (!data) return error("This invite has expired or does not exist.", 404);
    const round = data.payload as Round;
    const revision = Number(data.revision);
    if (action === "read" || round.closed) return Response.json(view(round, key, revision));
    const issue = change(round, key, action, name, votes);
    if (issue) return error(issue);
    const saved = await table()
      .update({ payload: round, revision: revision + 1 })
      .eq("id", id)
      .eq("revision", revision)
      .select("id");
    if (saved.error) return unavailable();
    if (saved.data.length) return Response.json(view(round, key, revision + 1));
  }
  return error("Someone else just voted. Please retry.", 409);
}
