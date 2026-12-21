/**
 * Vendor personal-information contract tests.
 *
 * Imports the real TypeScript modules through ts-node (transpile-only) so the
 * assertions run against production code, not a copy of it.
 *
 * Covered: field validation rules, the 18+ boundary, role restrictions, AES
 * round-tripping and tamper detection, ID masking and phone normalisation.
 */

process.env.TS_NODE_TRANSPILE_ONLY = 'true';
require('ts-node/register');

const test = require('node:test');
const assert = require('node:assert/strict');

const pii = require('../src/utils/pii');
const phone = require('../src/utils/phone');
const {
  vendorPersonalInfoSchema,
  VENDOR_INFO_ALLOWED_ROLES,
  parseDateOnly,
  toFieldErrors,
} = require('../src/modules/vendor/vendor-personal-info.schema');

const KEY = 'a'.repeat(64);
const OTHER_KEY = 'b'.repeat(64);

const IMAGE = 'data:image/jpeg;base64,' + 'A'.repeat(128);

function isoDateYearsAgo(years) {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString().slice(0, 10);
}

/** A minimal payload that satisfies every rule. */
function validPayload(overrides = {}) {
  return {
    firstName: 'Selam',
    fatherName: 'Tesfaye',
    grandfatherName: 'Bekele',
    profilePhotoUrl: 'https://res.cloudinary.com/demo/image/upload/selam.jpg',
    gender: 'FEMALE',
    dateOfBirth: '1995-04-12',
    phone: '0911223344',
    phoneVerificationToken: 'x'.repeat(40),
    alternativePhone: '0921223344',
    email: 'Selam@Example.com',
    emailVerificationToken: 'y'.repeat(40),
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    subCity: 'Bole',
    woreda: 'Woreda 05',
    houseNumber: 'New 123',
    nationalId: '123456789012',
    nationalIdFront: IMAGE,
    nationalIdBack: IMAGE,
    emergencyContactName: 'Tesfaye Bekele',
    emergencyContactPhone: '0931223344',
    emergencyContactRelationship: 'PARENT',
    ...overrides,
  };
}

function errorFields(payload) {
  const parsed = vendorPersonalInfoSchema.safeParse(payload);
  assert.equal(parsed.success, false, 'expected the payload to be rejected');
  return toFieldErrors(parsed.error);
}

// ── Accepted payload ────────────────────────────────────────────────────────

test('a complete, valid payload is accepted', () => {
  const parsed = vendorPersonalInfoSchema.safeParse(validPayload());
  assert.equal(parsed.success, true, JSON.stringify(parsed.success ? {} : parsed.error.issues));
});

test('email is normalised to lower case', () => {
  const parsed = vendorPersonalInfoSchema.safeParse(validPayload());
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.email, 'selam@example.com');
});

test('gender is optional', () => {
  const parsed = vendorPersonalInfoSchema.safeParse(validPayload({ gender: '' }));
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.gender, undefined);
});

test('alternative phone is optional', () => {
  const parsed = vendorPersonalInfoSchema.safeParse(validPayload({ alternativePhone: '' }));
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.alternativePhone, undefined);
});

// ── Required fields ─────────────────────────────────────────────────────────

test('every required field is rejected when missing', () => {
  const empty = {};
  const fields = errorFields(empty).map((e) => e.field);
  for (const required of [
    'firstName',
    'fatherName',
    'grandfatherName',
    'profilePhotoUrl',
    'dateOfBirth',
    'phone',
    'phoneVerificationToken',
    'email',
    'region',
    'city',
    'subCity',
    'woreda',
    'houseNumber',
    'nationalId',
    'nationalIdFront',
    'nationalIdBack',
    'emergencyContactName',
    'emergencyContactPhone',
    'emergencyContactRelationship',
  ]) {
    assert.ok(fields.includes(required), `expected an error for ${required}`);
  }
});

test('names reject digits and symbols', () => {
  const fields = errorFields(validPayload({ firstName: 'Selam123' })).map((e) => e.field);
  assert.ok(fields.includes('firstName'));

  const ok = errorFields(validPayload({ fatherName: 'A' })).map((e) => e.field);
  assert.ok(ok.includes('fatherName'), 'single-character name must be rejected');
});

test('address parts are required', () => {
  const fields = errorFields(validPayload({ woreda: '' })).map((e) => e.field);
  assert.ok(fields.includes('woreda'));
});

// ── Age boundary ────────────────────────────────────────────────────────────

test('someone under 18 is rejected', () => {
  const errors = errorFields(validPayload({ dateOfBirth: isoDateYearsAgo(17) }));
  const dobError = errors.find((e) => e.field === 'dateOfBirth');
  assert.ok(dobError, 'expected a date-of-birth error');
  assert.match(dobError.message, /18/);
});

test('someone who turns 18 today is accepted', () => {
  const now = new Date();
  const dob = new Date(
    Date.UTC(now.getUTCFullYear() - 18, now.getUTCMonth(), now.getUTCDate()),
  );
  const parsed = vendorPersonalInfoSchema.safeParse(
    validPayload({ dateOfBirth: dob.toISOString().slice(0, 10) }),
  );
  assert.equal(parsed.success, true);
});

test('someone one day short of 18 is rejected', () => {
  const now = new Date();
  const dob = new Date(
    Date.UTC(now.getUTCFullYear() - 18, now.getUTCMonth(), now.getUTCDate() + 1),
  );
  const errors = errorFields(validPayload({ dateOfBirth: dob.toISOString().slice(0, 10) }));
  assert.ok(errors.some((e) => e.field === 'dateOfBirth'));
});

test('impossible calendar dates are rejected', () => {
  assert.equal(parseDateOnly('1995-02-30'), null);
  assert.equal(parseDateOnly('12/04/1995'), null);
  assert.ok(parseDateOnly('1995-02-28') instanceof Date);
});

// ── Phone rules ─────────────────────────────────────────────────────────────

test('phone must be a valid Ethiopian number', () => {
  const fields = errorFields(validPayload({ phone: '12345' })).map((e) => e.field);
  assert.ok(fields.includes('phone'));
});

test('alternative phone cannot equal the primary number', () => {
  const errors = errorFields(
    validPayload({ phone: '0911223344', alternativePhone: '+251911223344' }),
  );
  assert.ok(errors.some((e) => e.field === 'alternativePhone'));
});

test('emergency contact needs its own number', () => {
  const errors = errorFields(
    validPayload({ phone: '0911223344', emergencyContactPhone: '0911223344' }),
  );
  assert.ok(errors.some((e) => e.field === 'emergencyContactPhone'));
});

test('phone normalisation handles every accepted form', () => {
  assert.equal(phone.normalizeEthiopianPhone('0911223344').normalized, '+251911223344');
  assert.equal(phone.normalizeEthiopianPhone('+251911223344').normalized, '+251911223344');
  assert.equal(phone.normalizeEthiopianPhone('251911223344').normalized, '+251911223344');
  assert.equal(phone.normalizeEthiopianPhone('0911 223 344').normalized, '+251911223344');
  assert.equal(phone.normalizeEthiopianPhone('12345').valid, false);
  assert.equal(phone.normalizeEthiopianPhone('').valid, false);
});

// ── Fayda ID ────────────────────────────────────────────────────────────────

test('national ID must be exactly 12 digits', () => {
  for (const bad of ['12345', '12345678901', '1234567890123', 'abcdefghijkl']) {
    const fields = errorFields(validPayload({ nationalId: bad })).map((e) => e.field);
    assert.ok(fields.includes('nationalId'), `${bad} should be rejected`);
  }
});

test('ID scans must be images within the size limit', () => {
  const fields = errorFields(validPayload({ nationalIdFront: 'not-an-image' })).map((e) => e.field);
  assert.ok(fields.includes('nationalIdFront'));

  const oversized =
    'data:image/jpeg;base64,' + 'A'.repeat(Math.ceil((6 * 1024 * 1024 * 4) / 3));
  const errors = errorFields(validPayload({ nationalIdBack: oversized }));
  assert.ok(errors.some((e) => e.field === 'nationalIdBack'));
});

test('the ID number is masked to its last four digits', () => {
  const masked = pii.maskNationalId('123456789012');
  assert.equal(masked, '********9012');
  assert.equal(masked.slice(-4), '9012');
  assert.ok(!masked.includes('12345678'), 'leading digits must not survive masking');
  assert.equal(pii.maskNationalId(''), '****');
});

// ── Role restriction ────────────────────────────────────────────────────────

test('only VENDOR may hold a personal-information record', () => {
  assert.deepEqual([...VENDOR_INFO_ALLOWED_ROLES], ['VENDOR']);
  assert.ok(!VENDOR_INFO_ALLOWED_ROLES.includes('ADMIN'));
  assert.ok(!VENDOR_INFO_ALLOWED_ROLES.includes('ADMINISTRATOR'));
  assert.ok(!VENDOR_INFO_ALLOWED_ROLES.includes('CUSTOMER'));
});

// ── Encryption ──────────────────────────────────────────────────────────────

test('the national ID number round-trips through AES-256-GCM', () => {
  const id = '123456789012';
  const encrypted = pii.encryptString(id, KEY);
  assert.ok(!encrypted.includes(id), 'the ciphertext must not contain the plaintext');
  assert.ok(encrypted.startsWith('pii:v1:'));
  assert.equal(pii.decryptString(encrypted, KEY), id);
});

test('encryption is randomised (no deterministic ciphertext)', () => {
  const a = pii.encryptString('123456789012', KEY);
  const b = pii.encryptString('123456789012', KEY);
  assert.notEqual(a, b);
});

test('a wrong key cannot decrypt', () => {
  const encrypted = pii.encryptString('123456789012', KEY);
  assert.throws(() => pii.decryptString(encrypted, OTHER_KEY));
});

test('tampering with the ciphertext is detected', () => {
  const encrypted = pii.encryptString('123456789012', KEY);
  const parts = encrypted.split(':');
  const cipher = Buffer.from(parts[4], 'base64');
  cipher[0] = cipher[0] ^ 0xff;
  parts[4] = cipher.toString('base64');
  assert.throws(() => pii.decryptString(parts.join(':'), KEY));
});

test('malformed keys are refused', () => {
  assert.throws(() => pii.encryptString('x', 'not-hex'));
  assert.throws(() => pii.encryptString('x', 'abc'));
});

test('ID scan buffers round-trip and detect tampering', () => {
  const original = Buffer.from('fake-jpeg-bytes-for-testing', 'utf8');
  const encrypted = pii.encryptBuffer(original, KEY);
  assert.ok(!encrypted.includes(original));
  assert.deepEqual(pii.decryptBuffer(encrypted, KEY), original);

  const tampered = Buffer.from(encrypted);
  tampered[tampered.length - 1] = tampered[tampered.length - 1] ^ 0xff;
  assert.throws(() => pii.decryptBuffer(tampered, KEY));

  assert.throws(() => pii.decryptBuffer(Buffer.from('nope'), KEY));
});

test('the ID hash is deterministic, scoped and non-reversible', () => {
  const a = pii.hashNationalId('123456789012');
  const b = pii.hashNationalId('123456789012');
  const c = pii.hashNationalId('123456789013');
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.length, 64);
  assert.ok(!a.includes('123456789012'));
});

// ── Age helpers ─────────────────────────────────────────────────────────────

test('age helpers agree on boundaries', () => {
  const dob = new Date(Date.UTC(2000, 5, 15));
  assert.equal(pii.calculateAge(dob, new Date(Date.UTC(2018, 5, 14))), 17);
  assert.equal(pii.calculateAge(dob, new Date(Date.UTC(2018, 5, 15))), 18);
  assert.equal(pii.isAtLeastAge(dob, 18, new Date(Date.UTC(2018, 5, 14))), false);
  assert.equal(pii.isAtLeastAge(dob, 18, new Date(Date.UTC(2018, 5, 15))), true);
});
