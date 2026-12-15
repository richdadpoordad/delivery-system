#!/usr/bin/env node

/**
 * Berry Delivery - Environment Variables Generator
 * Generates secure random secrets for JWT tokens
 */

const crypto = require('crypto');

console.log('🍇 ═══════════════════════════════════════════════════════════');
console.log('   Berry Delivery - Environment Variables Generator');
console.log('═══════════════════════════════════════════════════════════\n');

console.log('📋 Generated Secrets (copy these to Render):\n');
console.log('─────────────────────────────────────────────────────────────');

const jwtSecret = crypto.randomBytes(32).toString('hex');
const refreshSecret = crypto.randomBytes(32).toString('hex');
const chapaWebhook = crypto.randomBytes(16).toString('hex');

console.log('JWT_SECRET=' + jwtSecret);
console.log('REFRESH_TOKEN_SECRET=' + refreshSecret);
console.log('CHAPA_WEBHOOK_SECRET=' + chapaWebhook);

console.log('─────────────────────────────────────────────────────────────\n');
console.log('✅ Secrets generated successfully!');
console.log('\n📝 Next steps:');
console.log('   1. Copy the values above');
console.log('   2. Go to Render Dashboard → Your Service → Environment');
console.log('   3. Add these as environment variables');
console.log('   4. See ENV_TEMPLATE.md for complete list of variables\n');
console.log('🔒 Keep these secrets safe - never commit them to git!');
console.log('═══════════════════════════════════════════════════════════\n');
