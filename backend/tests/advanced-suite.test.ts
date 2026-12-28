import test from 'node:test';
import assert from 'node:assert/strict';

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://user:pass@localhost:5432/test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_12345678901234567890';
process.env.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'test_refresh_secret_12345678901234567890';

import {
  checkProductPhotoQuality,
  detectFakeReview,
  listAdvancedFeatures,
  parseDriverVoiceCommand,
  predictWeatherTrafficDelay,
  setAdvancedFeatureEnabled,
  verifyPodPhoto,
} from '../src/modules/ai/advanced-suite.service';

test('listAdvancedFeatures returns all 15 advanced AI functions (31-45) and toggles work', () => {
  const features = listAdvancedFeatures();
  assert.equal(features.length, 15);
  assert.equal(features[0].id, 31);
  assert.equal(features[features.length - 1].id, 45);

  const toggled = setAdvancedFeatureEnabled('driver_voice', false);
  assert.equal(toggled.enabled, false);
  setAdvancedFeatureEnabled('driver_voice', true);
  assert.equal(setAdvancedFeatureEnabled('driver_voice', true).enabled, true);
});

test('parseDriverVoiceCommand parses English and Swahili commands with confirmation flags', async () => {
  const swPickup = await parseDriverVoiceCommand('nimechukua oda sasa', 'sw');
  assert.equal(swPickup.intent, 'MARK_PICKED_UP');
  assert.equal(swPickup.requiresConfirmation, false);

  const enDeliver = await parseDriverVoiceCommand('I have delivered the parcel', 'en');
  assert.equal(enDeliver.intent, 'MARK_DELIVERED');
  assert.equal(enDeliver.requiresConfirmation, true);

  const sos = await parseDriverVoiceCommand('SOS emergency help needed', 'en');
  assert.equal(sos.intent, 'TRIGGER_SOS');
  assert.equal(sos.requiresConfirmation, true);
});

test('checkProductPhotoQuality flags low resolution and small files', async () => {
  const bad = await checkProductPhotoQuality({ width: 320, height: 320, fileSizeBytes: 8000, mimeType: 'image/jpeg' });
  assert.equal(bad.passed, false);
  assert.equal(bad.requiresVendorApproval, true);
  assert.ok(bad.issues.length >= 2);

  const good = await checkProductPhotoQuality({ width: 1080, height: 1080, fileSizeBytes: 250_000, mimeType: 'image/webp' });
  assert.equal(good.passed, true);
  assert.equal(good.qualityScore, 100);
});

test('verifyPodPhoto validates OTP and photo requirements', async () => {
  const ok = await verifyPodPhoto({
    orderId: 'ord-1',
    otpProvided: '4829',
    expectedOtp: '4829',
    photoUrl: 'https://cdn.example.com/pod.jpg',
    fileSizeBytes: 45_000,
  });
  assert.equal(ok.verified, true);
  assert.equal(ok.requiresHumanReview, false);

  const badOtp = await verifyPodPhoto({
    orderId: 'ord-1',
    otpProvided: '0000',
    expectedOtp: '4829',
    photoUrl: 'https://cdn.example.com/pod.jpg',
    fileSizeBytes: 45_000,
  });
  assert.equal(badOtp.verified, false);
  assert.equal(badOtp.requiresHumanReview, true);
});

test('predictWeatherTrafficDelay adjusts ETA for peak hours and rain', async () => {
  const clearOffPeak = await predictWeatherTrafficDelay({
    distanceKm: 5,
    baseEtaMin: 20,
    weatherCondition: 'clear',
    hourOfDay: 14,
  });
  assert.equal(clearOffPeak.delayMinutes, 0);
  assert.equal(clearOffPeak.delayAlert, false);

  const rainyPeak = await predictWeatherTrafficDelay({
    distanceKm: 6,
    baseEtaMin: 20,
    weatherCondition: 'heavy rain',
    hourOfDay: 18,
  });
  assert.ok(rainyPeak.delayMinutes >= 10);
  assert.equal(rainyPeak.delayAlert, true);
});

test('detectFakeReview flags spam links and unverified extremes', async () => {
  const spam = await detectFakeReview({
    comment: 'Visit http://spam.example.com now!!!!!!!',
    rating: 5,
    verifiedPurchase: false,
  });
  assert.equal(spam.flagged, true);
  assert.equal(spam.requiresHumanReview, true);

  const legit = await detectFakeReview({
    comment: 'Food arrived hot and driver was very polite.',
    rating: 5,
    verifiedPurchase: true,
  });
  assert.equal(legit.flagged, false);
});
