const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Core frontend routes and middleware exist', () => {
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'middleware.ts')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'login', 'page.tsx')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'register', 'page.tsx')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'verify-email', 'page.tsx')), true);
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'select-role', 'page.tsx')), true);
});

test('All four role dashboards and error/loading boundaries exist', () => {
  const requiredFiles = [
    ['src', 'app', 'error.tsx'],
    ['src', 'app', 'global-error.tsx'],
    ['src', 'app', 'loading.tsx'],
    ['src', 'app', 'dashboard', 'customer', 'page.tsx'],
    ['src', 'app', 'dashboard', 'vendor', 'page.tsx'],
    ['src', 'app', 'dashboard', 'driver', 'page.tsx'],
    ['src', 'app', 'dashboard', 'admin', 'page.tsx'],
  ];
  for (const segments of requiredFiles) {
    assert.equal(
      fs.existsSync(path.join(__dirname, '..', ...segments)),
      true,
      `Missing required file: ${segments.join('/')}`,
    );
  }
});

test('Payment screenshot upload and verification are routed through the backend proxy', () => {
  const paymentProxy = path.join(__dirname, '..', 'src', 'app', 'api', 'payments', '[...path]', 'route.ts');
  const uploadProxy = path.join(__dirname, '..', 'src', 'app', 'api', 'uploads', 'image', 'route.ts');
  const screenshotComponent = path.join(__dirname, '..', 'src', 'components', 'checkout', 'ScreenshotUpload.tsx');

  assert.equal(fs.existsSync(paymentProxy), true);
  assert.equal(fs.existsSync(uploadProxy), true);
  const componentSource = fs.readFileSync(screenshotComponent, 'utf8');
  assert.match(componentSource, /\/api\/uploads\/image/);
  assert.match(componentSource, /\/api\/payments\/screenshot\/upload/);
});
