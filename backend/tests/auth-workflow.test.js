process.env.TS_NODE_TRANSPILE_ONLY = 'true';
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_ID.endsWith('.apps.googleusercontent.com')) {
  process.env.GOOGLE_CLIENT_ID = '1234567890-citest.apps.googleusercontent.com';
}
if (!process.env.GOOGLE_CLIENT_SECRET) {
  process.env.GOOGLE_CLIENT_SECRET = 'GOCSPX-ci-test-secret';
}
require('./ts-register');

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

test('Google OAuth generates signed authUrl for both login and register', async () => {
  for (const type of ['login', 'register']) {
    const redirectUri = 'http://localhost:3001/api/auth/google-callback';
    const response = await fetch(
      `${baseUrl}/api/auth/google?type=${type}&redirect_uri=${encodeURIComponent(redirectUri)}`,
    );
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.success, true);
    assert.ok(data.authUrl.startsWith('https://accounts.google.com/o/oauth2/v2/auth?'));
    const parsed = new URL(data.authUrl);
    assert.equal(parsed.searchParams.get('redirect_uri'), redirectUri);
    const state = parsed.searchParams.get('state');
    assert.ok(state && state.startsWith(`${type}.`), `Expected state to start with ${type}.`);
  }
});

test('Google OAuth rejects untrusted redirect_uri', async () => {
  const response = await fetch(
    `${baseUrl}/api/auth/google?type=login&redirect_uri=${encodeURIComponent('https://evil.example.com/api/auth/google-callback')}`,
  );
  assert.equal(response.status, 400);
});
