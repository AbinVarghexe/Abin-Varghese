import { createFailover } from "./failover";
import { requestChat, requestEmbeddings, type ChatMessage, type ChatRequest, type Completion } from "./openai-compatible";
import { chatProviders, embeddingProviders, type AgentProvider } from "./providers";

/** The agent's access to AI models. Which provider answers is decided here and nowhere else. */

export interface AgentCompletionResult extends Completion {
  provider: AgentProvider;
  model: string;
}

export interface CompletionOptions {
  maxTokens: number;
  temperature: number;
  tools?: ChatRequest["tools"];
  attemptTimeoutMs?: number;
  /** Epoch ms by which a reply is needed, across all providers. */
  deadline?: number;
}

/** Replies usually take 1 to 5 seconds, so a longer wait is better spent on the next provider. */
const CHAT_ATTEMPT_MS = 7_000;
const CHAT_TOTAL_MS = 24_000;
const EMBED_ATTEMPT_MS = 5_000;
const EMBED_TOTAL_MS = 10_000;
const QUERY_EMBED_MS = 4_000;

// Kept apart because a provider's chat can work while its embeddings are down.
const chatFailover = createFailover("chat");
const embedFailover = createFailover("embeddings");

/** True when at least one chat provider is configured. */
export function hasConfiguredAgentProvider(): boolean {
  return chatProviders().length > 0;
}

/** Generates a reply with the first provider that can answer. */
export async function generateAgentReply(
  systemPrompt: string,
  history: readonly ChatMessage[],
  question: string,
  options: CompletionOptions
): Promise<AgentCompletionResult> {
  const messages: ChatMessage[] = [{ role: "system", content: systemPrompt }, ...history, { role: "user", content: question }];
  const candidates = chatProviders().map(({ name, endpoint, thinkingTokens = 0 }) => ({
    name,
    run: async (timeoutMs: number): Promise<AgentCompletionResult> => {
      const request = { messages, tools: options.tools, temperature: options.temperature, maxTokens: options.maxTokens + thinkingTokens };
      return { ...(await requestChat(endpoint, request, timeoutMs)), provider: name, model: endpoint.model };
    },
  }));
  const { value } = await chatFailover.run(candidates, {
    attemptTimeoutMs: options.attemptTimeoutMs ?? CHAT_ATTEMPT_MS,
    deadline: options.deadline ?? Date.now() + CHAT_TOTAL_MS,
    isUsable: (reply) => reply.text.length > 0 || reply.toolCalls.length > 0,
  });
  return value;
}

export interface EmbeddedBatch {
  /** Which provider made the vectors. Queries must be embedded by the same one. */
  provider: AgentProvider;
  vectors: number[][];
}

/** Embeds the knowledge passages with the first provider that can. */
export async function embedAgentBatch(texts: readonly string[]): Promise<EmbeddedBatch> {
  const candidates = embeddingProviders("passage").map(({ name, endpoint }) => ({
    name,
    run: async (timeoutMs: number): Promise<EmbeddedBatch> => ({ provider: name, vectors: await requestEmbeddings(endpoint, texts, timeoutMs) }),
  }));
  const { value } = await embedFailover.run(candidates, { attemptTimeoutMs: EMBED_ATTEMPT_MS, deadline: Date.now() + EMBED_TOTAL_MS });
  return value;
}

/**
 * Embeds a query with the provider that built the knowledge index. Never falls
 * back to another one: vectors from different models can't be compared.
 */
export async function embedAgentText(text: string, provider: AgentProvider): Promise<number[]> {
  const match = embeddingProviders("query").find(({ name }) => name === provider);
  if (!match) throw new Error(`${provider} embeddings are not configured`);
  try {
    const [vector] = await requestEmbeddings(match.endpoint, [text], QUERY_EMBED_MS);
    return vector;
  } catch (error) {
    embedFailover.noteFailure(provider, error);
    throw error;
  }
}
