/**
 * Small client for the OpenAI-style API that Gemini, NVIDIA NIM and Cloudflare
 * Workers AI all offer. Dependency-free so it can be tested with `node --test`.
 */

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  /** JSON Schema of the arguments. */
  parameters: Record<string, unknown>;
}

/** A tool the model asked for. The arguments are untrusted until validated. */
export interface ToolCall {
  name: string;
  arguments: unknown;
}

export interface Completion {
  text: string;
  toolCalls: ToolCall[];
}

export interface Endpoint {
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Provider-specific fields added to every request body. */
  extraBody?: Record<string, unknown>;
}

export interface ChatRequest {
  messages: readonly ChatMessage[];
  tools?: readonly ToolDefinition[];
  maxTokens: number;
  temperature: number;
}

/** Upstream error bodies are logged, so keep them short. */
const MAX_ERROR_BODY_CHARS = 300;
const EMBED_BATCH_SIZE = 16;

export class ProviderHttpError extends Error {
  readonly status: number;

  constructor(status: number, detail: string) {
    super(`HTTP ${status}: ${detail}`);
    this.name = "ProviderHttpError";
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function post(endpoint: Endpoint, path: string, body: Record<string, unknown>, timeoutMs: number): Promise<unknown> {
  const response = await fetch(`${endpoint.baseUrl}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${endpoint.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: endpoint.model, ...body, ...endpoint.extraBody }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new ProviderHttpError(response.status, (await response.text()).replace(/\s+/g, " ").slice(0, MAX_ERROR_BODY_CHARS));
  }
  return response.json();
}

function parseArguments(raw: unknown): unknown {
  if (typeof raw !== "string") return raw ?? {};
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return null;
  }
}

function parseToolCalls(raw: unknown): ToolCall[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((call: unknown): ToolCall[] => {
    const fn = isRecord(call) ? call.function : null;
    if (!isRecord(fn) || typeof fn.name !== "string") return [];
    return [{ name: fn.name, arguments: parseArguments(fn.arguments) }];
  });
}

export async function requestChat(endpoint: Endpoint, request: ChatRequest, timeoutMs: number): Promise<Completion> {
  const tools = request.tools ?? [];
  const data = await post(
    endpoint,
    "/chat/completions",
    {
      messages: request.messages,
      max_tokens: request.maxTokens,
      temperature: request.temperature,
      stream: false,
      ...(tools.length > 0 ? { tools: tools.map((tool) => ({ type: "function", function: tool })), tool_choice: "auto" } : {}),
    },
    timeoutMs
  );
  const choice: unknown = isRecord(data) && Array.isArray(data.choices) ? data.choices[0] : null;
  const message = isRecord(choice) ? choice.message : null;
  if (!isRecord(message)) throw new Error("The provider's reply had no message");
  return { text: typeof message.content === "string" ? message.content.trim() : "", toolCalls: parseToolCalls(message.tool_calls) };
}

function parseVectors(data: unknown, expected: number): number[][] {
  const rows: unknown[] = isRecord(data) && Array.isArray(data.data) ? data.data : [];
  const vectors = rows
    .map((row, position) => ({
      index: isRecord(row) && typeof row.index === "number" ? row.index : position,
      vector: isRecord(row) && Array.isArray(row.embedding) ? (row.embedding as number[]) : [],
    }))
    .sort((a, b) => a.index - b.index)
    .map((row) => row.vector);
  if (vectors.length !== expected || vectors.some((v) => v.length === 0)) throw new Error("The provider returned incomplete embeddings");
  return vectors;
}

/** Embeds texts in order. Batches run side by side to keep a cold start short. */
export async function requestEmbeddings(endpoint: Endpoint, texts: readonly string[], timeoutMs: number): Promise<number[][]> {
  const batches = Array.from({ length: Math.ceil(texts.length / EMBED_BATCH_SIZE) }, (_, i) =>
    texts.slice(i * EMBED_BATCH_SIZE, (i + 1) * EMBED_BATCH_SIZE)
  );
  const results = await Promise.all(
    batches.map(async (batch) => parseVectors(await post(endpoint, "/embeddings", { input: batch }, timeoutMs), batch.length))
  );
  return results.flat();
}
