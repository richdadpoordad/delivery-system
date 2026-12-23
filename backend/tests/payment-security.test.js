require('./ts-register');

const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const cookieParser = require('cookie-parser');

const { chapaWebhook } = require('../src/modules/payment/webhook.controller');
const chapaRoutes = require('../src/modules/payment/chapa.routes').default;

const app = express();
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));
app.use(cookieParser());
app.post('/api/payments/webhook/chapa', chapaWebhook);
app.use('/api/payments/chapa', chapaRoutes);

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('primary Chapa webhook rejects requests without a signature', async () => {
  const res = await fetch(`${baseUrl}/api/payments/webhook/chapa`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tx_ref: 'BRY-TEST-123' }),
  });
  assert.ok([401, 500].includes(res.status));
  assert.notEqual(res.status, 200);
});

test('secondary Chapa webhook rejects requests without a signature', async () => {
  const res = await fetch(`${baseUrl}/api/payments/chapa/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tx_ref: 'BRY-TEST-123' }),
  });
  assert.ok([401, 500].includes(res.status));
  assert.notEqual(res.status, 200);
});

test('Chapa manual verify endpoint requires authentication', async () => {
  const res = await fetch(`${baseUrl}/api/payments/chapa/verify/BRY-TEST-123`);
  assert.equal(res.status, 401);
});
