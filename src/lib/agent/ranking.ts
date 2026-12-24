/**
 * Hybrid ranking for the agent's retrieval: dense (embedding cosine) plus a
 * light keyword score, so retrieval still works when embeddings are down.
 * Pure and dependency-free for tests.
 */

export interface RankableDoc {
  id: string;
  title: string;
  text: string;
}

export interface RankedDoc<T extends RankableDoc> {
  doc: T;
  score: number;
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "about", "can", "could", "do", "does", "did", "for", "from", "has", "have", "he", "his",
  "him", "how", "i", "in", "is", "it", "me", "of", "on", "or", "so", "tell", "that", "the", "to", "was", "what",
  "when", "where", "which", "who", "why", "with", "you", "your", "abin", "abins", "varghese", "please", "any", "some",
]);

/** Dense similarity counts for more than keywords when both are available. */
const DENSE_WEIGHT = 0.75;
const KEYWORD_WEIGHT = 0.25;
const TITLE_BOOST = 2;

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}.+#-]*/gu) ?? [])
    .map((token) => token.replace(/[.-]+$/, ""))
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return normA === 0 || normB === 0 ? 0 : dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/** Share of query terms found in the doc (title hits count double), in 0..1. */
export function keywordScore(query: string, doc: RankableDoc): number {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return 0;
  const titleTokens = new Set(tokenize(doc.title));
  const bodyTokens = new Set(tokenize(doc.text));
  let hits = 0;
  for (const term of terms) {
    if (titleTokens.has(term)) hits += TITLE_BOOST;
    else if (bodyTokens.has(term)) hits += 1;
  }
  return Math.min(1, hits / (terms.length * TITLE_BOOST) * 1.5);
}

/**
 * Ranks docs by a blend of dense and keyword scores. Pass `null` vectors to
 * rank on keywords alone (embedding outage). Vectors of another length come
 * from a different embedding model, so those docs are ranked on keywords too.
 */
export function rankDocs<T extends RankableDoc>(
  query: string,
  docs: readonly T[],
  queryVector: readonly number[] | null,
  docVectors: ReadonlyMap<string, readonly number[]> | null,
  limit: number,
  minScore: number
): RankedDoc<T>[] {
  return docs
    .map((doc) => {
      const lexical = keywordScore(query, doc);
      const vector = docVectors?.get(doc.id);
      if (!queryVector || !vector || vector.length !== queryVector.length) return { doc, score: lexical };
      return { doc, score: DENSE_WEIGHT * cosineSimilarity(queryVector, vector) + KEYWORD_WEIGHT * lexical };
    })
    .filter((ranked) => ranked.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
