const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Core frontend routes and middleware exist', () => {
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'middleware.ts')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'login', 'page.tsx')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'register', 'page.tsx')), true);
});
