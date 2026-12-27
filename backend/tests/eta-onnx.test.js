'use strict';

require('./ts-register');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  getNairobiHourAndDow,
  predictEtaWithOnnx,
  etaPredictionInputSchema,
} = require('../src/modules/ai/eta-onnx.service');

test('Africa/Nairobi feature extraction uses Monday = 0 and EAT (+03:00) hour', () => {
  // 2026-12-28 is a Monday; 09:00 UTC = 12:00 Africa/Nairobi
  const res = getNairobiHourAndDow(new Date('2026-12-28T09:00:00.000Z'));
  assert.equal(res.dayOfWeek, 0);
  assert.equal(res.hour, 12);
});

test('etaPredictionInputSchema rejects invalid negative distance or mapEtaMin', () => {
  assert.throws(() => etaPredictionInputSchema.parse({ distanceKm: -1, mapEtaMin: 15 }));
  assert.throws(() => etaPredictionInputSchema.parse({ distanceKm: 5, mapEtaMin: 0 }));
});

test('predictEtaWithOnnx falls back to mapEtaMin when no trained model exists', async () => {
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eta-empty-'));
  const result = await predictEtaWithOnnx(
    { distanceKm: 5.4, mapEtaMin: 21.5, placedAt: '2026-12-28T09:00:00.000Z' },
    { mlDir: emptyDir },
  );
  assert.equal(result.source, 'map_eta_fallback');
  assert.equal(result.etaMinutes, 21.5);
  assert.equal(result.reason, 'model_not_trained_using_map_eta');
});

test('predictEtaWithOnnx falls back to mapEtaMin when trained only on SYNTHETIC_TEST_DATA', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eta-synth-'));
  fs.writeFileSync(
    path.join(tmpDir, 'eta_model.meta.json'),
    JSON.stringify({
      dataSource: 'SYNTHETIC_TEST_DATA',
      realTripCount: 3,
      minRealTripsRequired: 20,
      trainSamples: 64,
      testSamples: 16,
      modelMaeMinutes: 1.8,
      mapEtaMaeMinutes: 4.5,
      useOnnxModel: false,
      timezone: 'Africa/Nairobi',
      features: ['distance_km', 'map_eta_min', 'hour', 'day_of_week_mon0'],
      trainedAt: new Date().toISOString(),
    }),
  );

  const result = await predictEtaWithOnnx(
    { distanceKm: 7.0, mapEtaMin: 24.2 },
    { mlDir: tmpDir },
  );
  assert.equal(result.source, 'map_eta_fallback');
  assert.equal(result.etaMinutes, 24.2);
  assert.equal(result.reason, 'insufficient_real_trips_using_map_eta');
});
