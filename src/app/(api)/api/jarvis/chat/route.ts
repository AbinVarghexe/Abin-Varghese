import { NextResponse } from "next/server";
import { signSpeech } from "@/lib/agent/cloned-voice";
import { CANNED_REPLIES } from "@/lib/agent/guardrails";
import { hasConfiguredAgentProvider } from "@/lib/agent/llm";
import { clientKey, createRateLimiter } from "@/lib/agent/rate-limit";
import { AgentRequestSchema, runAgent } from "@/lib/agent/run-agent";

/**
 * Portfolio agent chat endpoint.
 * Knowledge: this site's own content only (see src/lib/agent/knowledge-base.ts).
 * Harness: origin check → rate limit → size + schema validation → runAgent
 * (input screen, RAG, grounded model call, output screen).
 */

const MAX_BODY_BYTES = 24_000;
const limiter = createRateLimiter();

interface ErrorBody {
  text: string;
  error: string;
}

function errorResponse(status: number, code: string, text: string = CANNED_REPLIES.error): NextResponse<ErrorBody> {
  return NextResponse.json({ text, error: code }, { status });
}

/** Only this site's pages may call the agent; stops it being used as a free LLM proxy. */
function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin requests from some browsers omit it
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request): Promise<NextResponse> {
  if (!isSameOrigin(req)) return errorResponse(403, "forbidden_origin");
  if (!limiter.hit(clientKey(req.headers))) return errorResponse(429, "rate_limited", CANNED_REPLIES.rate_limited);

  const declaredLength = Number(req.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return errorResponse(413, "too_large", CANNED_REPLIES.too_long);

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return errorResponse(413, "too_large", CANNED_REPLIES.too_long);

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return errorResponse(400, "invalid_json");
  }

  const parsed = AgentRequestSchema.safeParse(json);
  if (!parsed.success) return errorResponse(400, "invalid_request");

  if (!hasConfiguredAgentProvider()) {
    console.error("[agent] Neither GEMINI_API_KEY nor NVIDIA_NIM_API_KEY is set");
    return errorResponse(503, "not_configured");
  }

  try {
    const reply = await runAgent(parsed.data.messages);
    return NextResponse.json({ ...reply, speech: signSpeech(reply.text) });
  } catch (error) {
    console.error("[agent] chat failed:", error instanceof Error ? error.message : error);
    return errorResponse(502, "upstream_failed");
  }
}
