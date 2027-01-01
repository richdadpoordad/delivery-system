/**
 * Lazy AI Loading
 * Prevents AI services from blocking server startup
 */

import { logger } from '../../utils/logger';

let aiServicesInitialized = false;
let initializationPromise: Promise<void> | null = null;

/**
 * Initialize AI services lazily (non-blocking)
 */
export async function initializeAIServices(): Promise<void> {
  if (aiServicesInitialized) {
    return;
  }

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    try {
 logger.info('Initializing AI services...');

      // Check if AI provider is configured
      const aiProvider = process.env.AI_PROVIDER || (process.env.GROQ_API_KEY ? 'groq' : 'openai');
      const hasApiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY;

      if (!hasApiKey) {
 logger.warn('AI features disabled: No API keys configured');
        aiServicesInitialized = true;
        return;
      }

      // Initialize AI System Monitor (after delay to not block startup)
      const monitorEnabled = process.env.AI_MONITOR_ENABLED
        ? process.env.AI_MONITOR_ENABLED === 'true'
        : process.env.NODE_ENV === 'production';
      if (monitorEnabled) {
        setTimeout(async () => {
          try {
            const { systemMonitorService } = await import('./system-monitor.service');
            systemMonitorService.startMonitoring();
            logger.info('AI system monitor started');
          } catch (error) {
            logger.error({ msg: 'AI system monitor failed to start', err: (error as any)?.message || error });
          }
        }, 5000); // Start after 5 seconds
      } else {
        logger.info('AI system monitor disabled (set AI_MONITOR_ENABLED=true to enable)');
      }

 logger.info('AI services initialized');
      aiServicesInitialized = true;
    } catch (error) {
 logger.error({ msg: 'AI services initialization failed', err: error });
      aiServicesInitialized = false;
    } finally {
      initializationPromise = null;
    }
  })();

  return initializationPromise;
}

/**
 * Check if AI services are available (doesn't block)
 */
export function isAIAvailable(): boolean {
  const hasApiKey = !!(
    process.env.GROQ_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.ANTHROPIC_API_KEY
  );
  return hasApiKey;
}

/**
 * Ensure AI services are initialized before use
 * Returns immediately if not critical, or waits if critical
 */
export async function ensureAIInitialized(critical: boolean = false): Promise<boolean> {
  if (!isAIAvailable()) {
    if (critical) {
      throw new Error('AI services not available: No API keys configured');
    }
    return false;
  }

  if (aiServicesInitialized) {
    return true;
  }

  if (critical) {
    await initializeAIServices();
    return aiServicesInitialized;
  }

  // Non-critical: initialize in background
  initializeAIServices().catch(() => {});
  return false;
}
