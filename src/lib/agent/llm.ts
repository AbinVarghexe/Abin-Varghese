import { GoogleGenerativeAI } from "@google/generative-ai";
import { chatCompletion, embedBatch as nimEmbedBatch, embedText as nimEmbedText, type NimMessage } from "@/lib/nvidia-nim";

export type AgentProvider = "gemini" | "nvidia-nim";

export interface AgentCompletionResult {
  text: string;
  provider: AgentProvider;
  model: string;
}

const GEMINI_CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash";
const GEMINI_EMBED_MODEL = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
const NIM_CHAT_MODEL_LABEL = process.env.NVIDIA_NIM_CHAT_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b";

const GEMINI_COOLDOWN_MS = 10 * 60_000;
let geminiBlockedUntil = 0;

/** A rejected key (billing off, revoked) fails every call, so stop asking for a while. */
function noteGeminiFailure(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  if (!/\[(401|403)\b/.test(message) || !hasNimKey()) return;
  geminiBlockedUntil = Date.now() + GEMINI_COOLDOWN_MS;
  console.warn("[agent] Gemini rejected the API key (check billing in Google AI Studio). Using NVIDIA NIM for 10 minutes.");
}

function getGeminiClient(): GoogleGenerativeAI | null {
  if (Date.now() < geminiBlockedUntil) return null;
  const key = process.env.GEMINI_API_KEY?.trim();
  return key ? new GoogleGenerativeAI(key) : null;
}

function hasNimKey(): boolean {
  return Boolean(process.env.NVIDIA_NIM_API_KEY?.trim());
}

/** True when at least one chat provider (Gemini or NVIDIA NIM) is configured. */
export function hasConfiguredAgentProvider(): boolean {
  return Boolean(getGeminiClient() || hasNimKey());
}

/**
 * Generates a grounded reply using Gemini as the primary model and
 * automatically falls back to NVIDIA NIM if Gemini is unavailable or errors.
 */
export async function generateAgentReply(
  systemPrompt: string,
  history: readonly NimMessage[],
  question: string,
  options: { maxTokens: number; temperature: number }
): Promise<AgentCompletionResult> {
  const gemini = getGeminiClient();

  if (gemini) {
    try {
      const model = gemini.getGenerativeModel({
        model: GEMINI_CHAT_MODEL,
        systemInstruction: systemPrompt,
        generationConfig: {
          maxOutputTokens: options.maxTokens,
          temperature: options.temperature,
        },
      });

      const chat = model.startChat({
        history: history.map((msg) => ({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        })),
      });

      const result = await chat.sendMessage(question);
      const text = result.response.text().trim();
      if (text) {
        return { text, provider: "gemini", model: GEMINI_CHAT_MODEL };
      }
    } catch (error) {
      noteGeminiFailure(error);
      console.warn("[agent] Gemini chat failed, checking fallback:", error instanceof Error ? error.message : error);
      if (!hasNimKey()) throw error;
    }
  }

  if (!hasNimKey()) {
    throw new Error("No AI provider configured (GEMINI_API_KEY or NVIDIA_NIM_API_KEY required)");
  }

  const text = await chatCompletion(
    [{ role: "system", content: systemPrompt }, ...history, { role: "user", content: question }],
    { maxTokens: options.maxTokens, temperature: options.temperature }
  );

  return { text, provider: "nvidia-nim", model: NIM_CHAT_MODEL_LABEL };
}

/**
 * Embeds a batch of knowledge passages using the primary embedding provider.
 * Uses Gemini embeddings when configured, otherwise NVIDIA NIM.
 */
export async function embedAgentBatch(texts: string[]): Promise<number[][]> {
  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const model = gemini.getGenerativeModel({ model: GEMINI_EMBED_MODEL });
      const vectors: number[][] = [];
      for (const text of texts) {
        const res = await model.embedContent(text);
        vectors.push(res.embedding.values);
      }
      return vectors;
    } catch (error) {
      if (!hasNimKey()) throw error;
      noteGeminiFailure(error);
      console.warn("[agent] Gemini batch embed failed, falling back to NIM:", error instanceof Error ? error.message : error);
    }
  }
  return nimEmbedBatch(texts);
}

/** Embeds a single query string with the same provider used for the knowledge index. */
export async function embedAgentText(text: string): Promise<number[]> {
  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const model = gemini.getGenerativeModel({ model: GEMINI_EMBED_MODEL });
      const res = await model.embedContent(text);
      return res.embedding.values;
    } catch (error) {
      if (!hasNimKey()) throw error;
      noteGeminiFailure(error);
      console.warn("[agent] Gemini query embed failed, falling back to NIM:", error instanceof Error ? error.message : error);
    }
  }
  return nimEmbedText(text);
}
