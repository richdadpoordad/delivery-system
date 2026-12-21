import type { AIProvider, ChatCompletionRequest, ChatCompletionResponse, EmbeddingRequest, EmbeddingResponse, ModerationRequest, ModerationResponse } from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

type FailureState = 'timeout' | 'rate_limit' | 'insufficient_quota' | 'invalid_key' | 'provider_error' | 'circuit_open';

const breaker = { failures: 0, openedUntil: 0 };
const MAX_FAILURES = 5;
const OPEN_MS = 60_000;

function logFailure(state: FailureState, err: any) {
  console.warn(`[AI] failure state=${state} status=${err?.status || err?.statusCode || ''} message=${String(err?.message || err).slice(0, 180)}`);
}

function isQuotaError(err: any) {
  const msg = String(err?.message || '').toLowerCase();
  return msg.includes('insufficient_quota') || msg.includes('quota') && msg.includes('exceeded') && !msg.includes('rate limit');
}
function isInvalidKey(err: any) { return err?.status === 401 || err?.statusCode === 401 || String(err?.message||'').toLowerCase().includes('invalid api key'); }
function isRateLimit(err: any) { return err?.status === 429 || err?.statusCode === 429; }
function isTimeout(err: any) { return err?.name === 'AbortError' || String(err?.message||'').toLowerCase().includes('timeout'); }

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: any;
  const timeout = new Promise<never>((_, rej) => { t = setTimeout(() => { const e: any = new Error('AI provider timeout'); e.name='AbortError'; rej(e); }, ms); });
  try { return await Promise.race([p, timeout]); } finally { clearTimeout(t); }
}

async function callWithResilience<T>(fn: () => Promise<T>, timeoutMs: number): Promise<T> {
  const now = Date.now();
  if (breaker.openedUntil > now) {
    const err: any = new AppError(503, 'AI provider temporarily unavailable (circuit open)');
    logFailure('circuit_open', err);
    throw err;
  }

  let attempt = 0;
  let delay = 500;
  while (true) {
    attempt++;
    try {
      const result = await withTimeout(fn(), timeoutMs);
      breaker.failures = 0;
      return result;
    } catch (err: any) {
      if (isInvalidKey(err)) { logFailure('invalid_key', err); breaker.failures++; break; }
      if (isQuotaError(err)) { logFailure('insufficient_quota', err); breaker.failures = MAX_FAILURES; breaker.openedUntil = Date.now() + OPEN_MS; throw err; }
      if (isTimeout(err)) { logFailure('timeout', err); }
      else if (isRateLimit(err)) { logFailure('rate_limit', err); }
      else { logFailure('provider_error', err); }

      const retryable = (isRateLimit(err) || isTimeout(err)) && !isQuotaError(err) && !isInvalidKey(err);
      if (!retryable || attempt >= 3) {
        breaker.failures++;
        if (breaker.failures >= MAX_FAILURES) breaker.openedUntil = Date.now() + OPEN_MS;
        throw err;
      }
      const retryAfter = Number(err?.headers?.['retry-after']);
      const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : delay + Math.floor(Math.random() * 250);
      await new Promise((r) => setTimeout(r, wait));
      delay *= 2;
    }
  }
  breaker.failures++;
  if (breaker.failures >= MAX_FAILURES) breaker.openedUntil = Date.now() + OPEN_MS;
  throw new AppError(503, 'AI provider unavailable');
}

export class ResilientAIProvider implements AIProvider {
  constructor(private inner: AIProvider, private timeoutMs = 15000) {}
  isAvailable() { return this.inner.isAvailable(); }
  chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse> { return callWithResilience(() => this.inner.chat(request), this.timeoutMs); }
  embed(request: EmbeddingRequest): Promise<EmbeddingResponse> { return callWithResilience(() => this.inner.embed(request), this.timeoutMs); }
  async moderate(request: ModerationRequest): Promise<ModerationResponse> {
    if (!this.inner.moderate) return { flagged: false, categories: {}, categoryScores: {} };
    return callWithResilience(() => this.inner.moderate!(request), this.timeoutMs);
  }
}
