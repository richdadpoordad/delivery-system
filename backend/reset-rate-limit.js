/**
 * Reset Rate Limiter Cache
 * Run this if you get "Too many attempts" error during development
 */

const { createClient } = require('redis');

async function resetRateLimiter() {
  console.log('🔄 Resetting rate limiter cache...');
  
  try {
    // Try to connect to Redis if available
    const redis = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: false, // Don't retry if Redis is down
      }
    });

    redis.on('error', () => {
      // Redis not available, that's okay
      console.log('ℹ️  Redis not available (using in-memory rate limiting)');
      console.log('✅ In-memory rate limits will reset when server restarts');
      process.exit(0);
    });

    await redis.connect();
    
    // Clear all rate limit keys
    const keys = await redis.keys('rl:*');
    if (keys.length > 0) {
      await redis.del(keys);
      console.log(`✅ Cleared ${keys.length} rate limit entries from Redis`);
    } else {
      console.log('ℹ️  No rate limit entries found in Redis');
    }
    
    await redis.quit();
    console.log('✅ Rate limiter reset complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Solution: Just restart your backend server:');
    console.log('   cd backend && npm run dev');
    process.exit(1);
  }
}

resetRateLimiter();
