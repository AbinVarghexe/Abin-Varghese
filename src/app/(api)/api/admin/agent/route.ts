import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { refreshKnowledge } from "@/lib/agent/knowledge-base";
import { addFact, deleteFact, LearningNotSetUpError, loadOverview, markReviewed } from "@/lib/agent/learning-store";

/** The agent's review page: how it is doing, what it could not answer, and the facts Abin adds. */

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_fact"),
    question: z.string().trim().min(3, "Add the question.").max(300, "Keep the question under 300 characters."),
    answer: z.string().trim().min(3, "Add the answer.").max(800, "Keep the answer under 800 characters."),
    turnIds: z.array(z.string().uuid()).max(200).default([]),
  }),
  z.object({ action: z.literal("dismiss"), turnIds: z.array(z.string().uuid()).min(1).max(200) }),
  z.object({ action: z.literal("delete_fact"), id: z.string().uuid() }),
]);

function failure(error: unknown): NextResponse {
  if (error instanceof LearningNotSetUpError) return NextResponse.json({ error: "not_set_up" }, { status: 503 });
  console.error("[agent] review page failed:", error instanceof Error ? error.message : error);
  return NextResponse.json({ error: "Could not reach the database. Try again." }, { status: 502 });
}

export async function GET(): Promise<NextResponse> {
  const { response } = await requireAdminSession();
  if (response) return response;
  try {
    return NextResponse.json(await loadOverview());
  } catch (error) {
    return failure(error);
  }
}

export async function POST(req: Request): Promise<NextResponse> {
  const { response } = await requireAdminSession();
  if (response) return response;

  const parsed = ActionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  try {
    const request = parsed.data;
    if (request.action === "add_fact") {
      await addFact(request.question, request.answer);
      await markReviewed(request.turnIds);
    } else if (request.action === "dismiss") {
      await markReviewed(request.turnIds);
    } else {
      await deleteFact(request.id);
    }
    if (request.action !== "dismiss") refreshKnowledge();
    return NextResponse.json(await loadOverview());
  } catch (error) {
    return failure(error);
  }
}
