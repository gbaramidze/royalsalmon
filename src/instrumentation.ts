/**
 * Runs once when the server starts. In production it keeps the Telegram bot answering right away;
 * a dev server must not read the live bot's messages.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.NODE_ENV !== 'production' || process.env.NEXT_PHASE === 'phase-production-build') return;
    const { startBotPolling } = await import('@/lib/telegram');
    startBotPolling();
  }
}
