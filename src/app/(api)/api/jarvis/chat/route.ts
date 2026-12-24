import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { signSpeech } from "@/lib/agent/cloned-voice";
import { CANNED_REPLIES } from "@/lib/agent/guardrails";
import { hasConfiguredAgentProvider } from "@/lib/agent/llm";
import { isTurnLogAvailable, recordTurn } from "@/lib/agent/learning-store";
import { clientKey, createRateLimiter } from "@/lib/agent/rate-limit";
import { isSameOrigin } from "@/lib/agent/same-origin";
import { AgentRequestSchema, runAgent, type AgentReply } from "@/lib/agent/run-agent";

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

function outcomeOf(reply: AgentReply): string {
  return reply.blocked ?? (reply.missingFact ? "unknown" : "answered");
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
    console.error("[agent] No AI provider is configured (Gemini, NVIDIA NIM or Cloudflare)");
    return errorResponse(503, "not_configured");
  }

  const question = parsed.data.messages.at(-1)?.content ?? "";
  // The scheduled eval marks its questions so they don't fill the review list.
  const shouldLog = !req.headers.has("x-agent-eval");
  const startedAt = Date.now();
  const id = randomUUID();
  try {
    const reply = await runAgent(parsed.data.messages);
    const latencyMs = Date.now() - startedAt;
    const outcome = outcomeOf(reply);
    if (shouldLog) {
      after(() =>
        recordTurn({
          id,
          outcome,
          provider: reply.provider ?? null,
          model: reply.model ?? null,
          latencyMs,
          tools: reply.actions?.map((action) => action.type) ?? [],
          // Only questions the site could not answer are kept.
          question: reply.missingFact ? question : null,
        })
      );
    }
    const turnId = shouldLog && !reply.blocked && isTurnLogAvailable() ? id : undefined;
    return NextResponse.json({ ...reply, turnId, speech: signSpeech(reply.text) });
  } catch (error) {
    if (shouldLog) {
      after(() => recordTurn({ id, outcome: "error", provider: null, model: null, latencyMs: Date.now() - startedAt, tools: [], question: null }));
    }
    console.error("[agent] chat failed:", error instanceof Error ? error.message : error);
    return errorResponse(502, "upstream_failed");
  }
}
