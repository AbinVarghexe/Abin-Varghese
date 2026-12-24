import type { Endpoint } from "./openai-compatible";

/**
 * The AI providers, in the order they are tried. A provider without its key is
 * left out, so any one of them is enough to run the agent.
 */

export type AgentProvider = "gemini" | "nvidia-nim" | "cloudflare";

export interface ProviderEndpoint {
  name: AgentProvider;
  endpoint: Endpoint;
  /** Extra reply tokens for models that always think first. */
  thinkingTokens?: number;
}

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const NIM_BASE_URL = "https://integrate.api.nvidia.com/v1";
/** The account id becomes part of a URL. */
const CLOUDFLARE_ACCOUNT_ID = /^[a-f0-9]{32}$/i;
const GEMINI_THINKING_TOKENS = 1_024;

// Every model can be replaced from the environment when its provider retires it.
const GEMINI_CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite";
const GEMINI_EMBED_MODEL = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
const NIM_CHAT_MODEL = process.env.NVIDIA_NIM_CHAT_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b";
const NIM_EMBED_MODEL = process.env.NVIDIA_NIM_EMBED_MODEL || "nvidia/nemotron-3.5-embed-1b";
// Both run on Cloudflare's free daily allowance; several larger models there need a paid plan.
const CLOUDFLARE_CHAT_MODEL = process.env.CLOUDFLARE_CHAT_MODEL || "@cf/google/gemma-4-26b-a4b-it";
const CLOUDFLARE_EMBED_MODEL = process.env.CLOUDFLARE_EMBED_MODEL || "@cf/baai/bge-m3";

/** Reasoning adds seconds of silence and can use up the whole reply budget. */
const NO_THINKING = { chat_template_kwargs: { enable_thinking: false } };

interface Credentials {
  baseUrl: string;
  apiKey: string;
}

function geminiCredentials(): Credentials | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return apiKey ? { baseUrl: GEMINI_BASE_URL, apiKey } : null;
}

function nimCredentials(): Credentials | null {
  const apiKey = process.env.NVIDIA_NIM_API_KEY?.trim();
  return apiKey ? { baseUrl: NIM_BASE_URL, apiKey } : null;
}

function cloudflareCredentials(): Credentials | null {
  const apiKey = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
  if (!apiKey || !CLOUDFLARE_ACCOUNT_ID.test(accountId)) return null;
  return { baseUrl: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`, apiKey };
}

export function chatProviders(): ProviderEndpoint[] {
  const gemini = geminiCredentials();
  const nim = nimCredentials();
  const cloudflare = cloudflareCredentials();
  return [
    ...(gemini
      ? [{ name: "gemini" as const, endpoint: { ...gemini, model: GEMINI_CHAT_MODEL, extraBody: { reasoning_effort: "low" } }, thinkingTokens: GEMINI_THINKING_TOKENS }]
      : []),
    ...(nim ? [{ name: "nvidia-nim" as const, endpoint: { ...nim, model: NIM_CHAT_MODEL, extraBody: NO_THINKING } }] : []),
    ...(cloudflare
      ? [{
          name: "cloudflare" as const,
          // rejectIfBusy fails at once instead of queueing, so the next provider can answer.
          endpoint: { ...cloudflare, model: CLOUDFLARE_CHAT_MODEL, extraBody: { ...NO_THINKING, options: { rejectIfBusy: true } } },
        }]
      : []),
  ];
}

export function embeddingProviders(purpose: "query" | "passage"): ProviderEndpoint[] {
  const gemini = geminiCredentials();
  const nim = nimCredentials();
  const cloudflare = cloudflareCredentials();
  return [
    ...(gemini ? [{ name: "gemini" as const, endpoint: { ...gemini, model: GEMINI_EMBED_MODEL } }] : []),
    ...(nim
      ? [{ name: "nvidia-nim" as const, endpoint: { ...nim, model: NIM_EMBED_MODEL, extraBody: { input_type: purpose, encoding_format: "float" } } }]
      : []),
    ...(cloudflare ? [{ name: "cloudflare" as const, endpoint: { ...cloudflare, model: CLOUDFLARE_EMBED_MODEL } }] : []),
  ];
}
