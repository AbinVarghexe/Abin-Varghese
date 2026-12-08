/**
 * NVIDIA NIM API Client
 * Handles embeddings (NIM_EMBED_MODEL) and the chat LLM (NIM_CHAT_MODEL)
 * Free tier: https://build.nvidia.com
 */

const NIM_BASE_URL = "https://integrate.api.nvidia.com/v1";
// meta/llama-3.3-70b-instruct was retired by NVIDIA on 2026-08-26 (HTTP 410).
// Override with NVIDIA_NIM_CHAT_MODEL when this one is retired too.
const NIM_CHAT_MODEL = process.env.NVIDIA_NIM_CHAT_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b";
// nvidia/nv-embedqa-e5-v5 was retired on 2026-08-25. This model returns 2048-dim vectors.
const NIM_EMBED_MODEL = process.env.NVIDIA_NIM_EMBED_MODEL || "nvidia/nemotron-3.5-embed-1b";
/** Used when the main model errors, for example after NVIDIA retires it. */
const NIM_FALLBACK_MODEL = "nvidia/nemotron-3.5-bolt-e4b";
const CHAT_TIMEOUT_MS = 15_000;
const EMBED_TIMEOUT_MS = 8_000;
/** Upstream error bodies are logged, so keep them short. */
const MAX_ERROR_BODY_CHARS = 200;

function getNimKey(): string {
  const key = process.env.NVIDIA_NIM_API_KEY;
  if (!key) throw new Error("NVIDIA_NIM_API_KEY is not set in .env.local");
  return key;
}

// ── EMBEDDING ────────────────────────────────────────────────────

export async function embedText(text: string): Promise<number[]> {
  const key = getNimKey();

  const response = await fetch(`${NIM_BASE_URL}/embeddings`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: NIM_EMBED_MODEL,
      input: text,
      input_type: "query",
      encoding_format: "float",
    }),
    signal: AbortSignal.timeout(EMBED_TIMEOUT_MS),
  });

  if (!response.ok) {
    const err = (await response.text()).slice(0, MAX_ERROR_BODY_CHARS);
    throw new Error(`NIM Embed Error ${response.status}: ${err}`);
  }

  const data = await response.json() as { data: { embedding: number[] }[] };
  return data.data[0].embedding;
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const key = getNimKey();
  const BATCH_SIZE = 16; // Safe limit for many embedding APIs
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    
    const response = await fetch(`${NIM_BASE_URL}/embeddings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: NIM_EMBED_MODEL,
        input: batch,
        input_type: "passage",
        encoding_format: "float",
      }),
      signal: AbortSignal.timeout(EMBED_TIMEOUT_MS),
    });

    if (!response.ok) {
      const err = (await response.text()).slice(0, MAX_ERROR_BODY_CHARS);
      throw new Error(`NIM Batch Embed Error ${response.status}: ${err}`);
    }

    const data = await response.json() as { data: { index: number; embedding: number[] }[] };
    const batchEmbeds = data.data
      .sort((a, b) => a.index - b.index)
      .map((d) => d.embedding);
    
    allEmbeddings.push(...batchEmbeds);
  }

  return allEmbeddings;
}

// ── CHAT COMPLETION ──────────────────────────────────────────────────────────

export interface NimMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

type ChatOptions = { maxTokens?: number; temperature?: number };

export async function chatCompletion(messages: NimMessage[], options?: ChatOptions): Promise<string> {
  try {
    return await requestChat(NIM_CHAT_MODEL, messages, options);
  } catch (error) {
    console.warn("[agent] NIM chat failed, trying the fallback model:", error instanceof Error ? error.message : error);
    return requestChat(NIM_FALLBACK_MODEL, messages, options);
  }
}

async function requestChat(model: string, messages: NimMessage[], options?: ChatOptions): Promise<string> {
  const key = getNimKey();

  const response = await fetch(`${NIM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: options?.maxTokens ?? 350,
      temperature: options?.temperature ?? 0.65,
      stream: false,
      // Reasoning adds seconds of silence and can use up the whole reply budget.
      chat_template_kwargs: { enable_thinking: false },
    }),
    signal: AbortSignal.timeout(CHAT_TIMEOUT_MS),
  });

  if (!response.ok) {
    const err = (await response.text()).slice(0, MAX_ERROR_BODY_CHARS);
    throw new Error(`NIM Chat Error ${response.status}: ${err}`);
  }

  const data = await response.json() as {
    choices?: { message?: { content?: string | null } }[];
  };
  // Empty string, not a placeholder: callers decide what to show for no answer.
  return data.choices?.[0]?.message?.content ?? "";
}
