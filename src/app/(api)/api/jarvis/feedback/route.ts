import { NextResponse } from "next/server";
import { z } from "zod";
import { rateTurn } from "@/lib/agent/learning-store";
import { clientKey, createRateLimiter } from "@/lib/agent/rate-limit";
import { isSameOrigin } from "@/lib/agent/same-origin";

/** Saves a visitor's thumbs up or down for one reply. The id comes from the chat response. */

const limiter = createRateLimiter();

const FeedbackSchema = z.object({
  turnId: z.string().uuid(),
  rating: z.union([z.literal(1), z.literal(-1)]),
  question: z.string().max(600).default(""),
});

export async function POST(req: Request): Promise<NextResponse> {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "forbidden_origin" }, { status: 403 });
  if (!limiter.hit(clientKey(req.headers))) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const parsed = FeedbackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  try {
    const saved = await rateTurn(parsed.data.turnId, parsed.data.rating, parsed.data.question);
    return saved ? NextResponse.json({ saved }) : NextResponse.json({ error: "not_saved" }, { status: 409 });
  } catch (error) {
    console.error("[agent] feedback failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "not_saved" }, { status: 502 });
  }
}
