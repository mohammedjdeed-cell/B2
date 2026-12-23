import { timingSafeEqual, createHash } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import { InputError } from './exam.js';

const MODEL = 'claude-opus-5-6';

export class NoAnswerError extends Error {}

// Both variables are required: without an access code, anyone who finds the URL could spend the API budget.
export const isConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY && process.env.ACCESS_CODE);

const digest = (s) => createHash('sha256').update(String(s)).digest();
const codeMatches = (given) => timingSafeEqual(digest(given ?? ''), digest(process.env.ACCESS_CODE));

let client;
export async function ask({ system, messages, effort, maxTokens, schema }) {
  client ??= new Anthropic({ timeout: 50_000, maxRetries: 1 });
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { effort, ...(schema && { format: { type: 'json_schema', schema } }) },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  if (response.stop_reason !== 'end_turn' || !text) throw new NoAnswerError(response.stop_reason);
  return text;
}

// Wraps an endpoint with the checks and error messages both of them share.
export const endpoint = (run) => async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ fehler: 'Nur POST.' });
  if (!isConfigured()) return res.status(503).json({ fehler: 'Der KI-Partner ist nicht eingerichtet.' });
  if (!codeMatches(req.headers['x-access-code'])) return res.status(401).json({ fehler: 'Der Zugangscode stimmt nicht.' });
  try {
    return res.status(200).json(await run(req.body));
  } catch (err) {
    if (err instanceof InputError) return res.status(400).json({ fehler: err.message });
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ fehler: 'Gerade sind zu viele Anfragen unterwegs. Versuch es in einer Minute noch einmal.' });
    console.error('Claude request failed:', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
    return res.status(502).json({ fehler: 'Der KI-Partner antwortet gerade nicht.' });
  }
};
