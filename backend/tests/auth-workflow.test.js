process.env.TS_NODE_TRANSPILE_ONLY = 'true';
require('ts-node/register');

const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('../src/modules/auth/auth.routes').default;

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use((error, _req, res, _next) => {
  res.status(error.statusCode || 500).json({ error: error.message });
});

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
});

test('role selection requires the verified user session', async () => {
  const response = await fetch(`${baseUrl}/api/auth/select-role`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'someone@example.com', role: 'CUSTOMER' }),
  });

  assert.equal(response.status, 401);
});

test('profile completion requires the authenticated session identity', async () => {
  const response = await fetch(`${baseUrl}/api/auth/complete-profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'someone@example.com',
      role: 'ADMIN',
      profileData: {},
    }),
  });

  assert.equal(response.status, 401);
});
