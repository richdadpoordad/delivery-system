const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Prisma schema and backend entrypoint exist', () => {
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'prisma', 'schema.prisma')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'index.ts')), true);
});
