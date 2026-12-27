import test from 'node:test';
import assert from 'node:assert/strict';

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://user:pass@localhost:5432/test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_12345678901234567890';
process.env.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'test_refresh_secret_12345678901234567890';

import {
  buildStkPassword,
  buildStkPushPayload,
  clearMpesaTokenCache,
  getDarajaAccessToken,
  getKenyaTimestamp,
  mapDarajaResultCode,
  normalizeKenyanMpesaPhone,
  validateMpesaConfig,
  verifyCallbackSecret,
  type MpesaConfig,
} from '../src/modules/payment/mpesa.service';

const baseConfig: MpesaConfig = {
  mpesaEnv: 'sandbox',
  consumerKey: 'key_123',
  consumerSecret: 'sec_456',
  shortCode: '174379',
  passkey: 'pass_789',
  accountType: 'PAYBILL',
  partyB: '174379',
  callbackUrl: 'https://example.com/api/payments/mpesa/callback',
  callbackSecret: 'super_secret_32chars_long_123456',
  allowLocalhostCallback: false,
};

test('normalizeKenyanMpesaPhone accepts 07, 01, +254, 254 and rejects invalid', () => {
  assert.equal(normalizeKenyanMpesaPhone('0712345678'), '254712345678');
  assert.equal(normalizeKenyanMpesaPhone('0112345678'), '254112345678');
  assert.equal(normalizeKenyanMpesaPhone('+254712345678'), '254712345678');
  assert.equal(normalizeKenyanMpesaPhone('254112345678'), '254112345678');
  assert.throws(() => normalizeKenyanMpesaPhone('0912345678'));
});

test('getKenyaTimestamp and buildStkPassword match Daraja spec', () => {
  const fixedUtc = new Date(Date.UTC(2026, 0, 15, 10, 5, 9)); // 13:05:09 EAT
  const ts = getKenyaTimestamp(fixedUtc);
  assert.equal(ts, '20260115130509');
  const pw = buildStkPassword('174379', 'pass_789', ts);
  assert.equal(pw, Buffer.from('174379pass_78920260115130509').toString('base64'));
});

test('validateMpesaConfig rejects localhost callback URL and missing env', () => {
  assert.throws(() =>
    validateMpesaConfig({ ...baseConfig, callbackUrl: 'http://localhost:4000/api/payments/mpesa/callback' }),
  );
  assert.throws(() => validateMpesaConfig({ ...baseConfig, passkey: '' }));
  assert.doesNotThrow(() => validateMpesaConfig(baseConfig));
});

test('buildStkPushPayload sets CustomerPayBillOnline vs CustomerBuyGoodsOnline', () => {
  const paybill = buildStkPushPayload({
    cfg: baseConfig,
    phone: '254712345678',
    wholeAmount: 250,
    orderRef: 'ORD-1001',
    timestamp: '20260115130509',
  });
  assert.equal(paybill.TransactionType, 'CustomerPayBillOnline');
  assert.equal(paybill.PartyB, '174379');
  assert.equal(paybill.Amount, 250);
  assert.ok(paybill.CallBackURL.endsWith('/super_secret_32chars_long_123456'));

  const till = buildStkPushPayload({
    cfg: { ...baseConfig, accountType: 'TILL', partyB: '555666' },
    phone: '254712345678',
    wholeAmount: 250,
    orderRef: 'ORD-1001',
    timestamp: '20260115130509',
  });
  assert.equal(till.TransactionType, 'CustomerBuyGoodsOnline');
  assert.equal(till.PartyB, '555666');
});

test('getDarajaAccessToken caches OAuth token until near expiry', async () => {
  clearMpesaTokenCache();
  let calls = 0;
  const mockFetch = (async () => {
    calls += 1;
    return new Response(JSON.stringify({ access_token: 'tok_abc', expires_in: '3599' }), { status: 200 });
  }) as unknown as typeof fetch;

  const t1 = await getDarajaAccessToken(baseConfig, mockFetch);
  const t2 = await getDarajaAccessToken(baseConfig, mockFetch);
  assert.equal(t1, 'tok_abc');
  assert.equal(t2, 'tok_abc');
  assert.equal(calls, 1);
});

test('mapDarajaResultCode & verifyCallbackSecret handle failure codes and secret verification', () => {
  assert.equal(mapDarajaResultCode(0).status, 'COMPLETED');
  assert.match(mapDarajaResultCode(1).userMessage, /Insufficient/i);
  assert.match(mapDarajaResultCode(1032).userMessage, /cancelled/i);
  assert.match(mapDarajaResultCode(1037).userMessage, /timed out/i);
  assert.match(mapDarajaResultCode(2001).userMessage, /Wrong M-Pesa PIN/i);
  assert.equal(verifyCallbackSecret('abc', 'abc'), true);
  assert.equal(verifyCallbackSecret('abc', 'xyz'), false);
});
