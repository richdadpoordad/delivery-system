/**
 * Standalone 1-Minute Health Monitor
 * Runs independently of the main Express process and AI provider.
 */

const HEALTH_URL = process.env.HEALTH_CHECK_URL || 'http://127.0.0.1:4000/health';
const INTERVAL_MS = Number(process.env.HEALTH_MONITOR_INTERVAL_MS || 60000);

async function checkOnce() {
  const startedAt = Date.now();
  try {
    const res = await fetch(HEALTH_URL, { signal: AbortSignal.timeout(5000) });
    const latencyMs = Date.now() - startedAt;
    const status = res.status;
    console.log(JSON.stringify({ ts: new Date().toISOString(), status, latencyMs, ok: res.ok }));
  } catch (err) {
    console.error(
      JSON.stringify({
        ts: new Date().toISOString(),
        ok: false,
        severity: 'CRITICAL',
        error: err && err.message ? err.message : 'Health check unreachable',
      }),
    );
  }
}

if (require.main === module) {
  void checkOnce();
  setInterval(() => {
    void checkOnce();
  }, INTERVAL_MS);
}

module.exports = { checkOnce };
