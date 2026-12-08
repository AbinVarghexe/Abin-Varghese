import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { getAchievements } from "@/lib/achievements";
import { generateAgentReply, hasConfiguredAgentProvider } from "@/lib/agent/llm";
import { EXTRACTION_PROMPT, parseProfile, suggestImport } from "@/lib/linkedin-import";
import { getSiteCopyContent } from "@/lib/site-copy-content";

export const maxDuration = 120;

const schema = z.object({ text: z.string().trim().min(40, "Add more of your profile text.").max(40_000, "That is too long. Paste one part at a time.") });

/** Reads profile text and suggests changes. It saves nothing; the admin approves and saves them. */
export async function POST(request: NextRequest) {
  const { response } = await requireAdminSession();
  if (response) return response;

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
  if (!hasConfiguredAgentProvider()) return NextResponse.json({ error: "No AI key is set up for this site." }, { status: 503 });

  try {
    const reply = await generateAgentReply(EXTRACTION_PROMPT, [], body.data.text, { maxTokens: 8000, temperature: 0 });
    const [siteCopy, achievements] = await Promise.all([getSiteCopyContent(), getAchievements()]);
    return NextResponse.json(
      suggestImport(parseProfile(reply.text), siteCopy.aboutTimelineEntries, achievements.map((item) => item.title))
    );
  } catch (error) {
    console.error("LinkedIn import failed:", error);
    return NextResponse.json({ error: "Could not read that text. Try again, or paste a smaller part." }, { status: 502 });
  }
}
