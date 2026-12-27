import fs from 'fs';
import path from 'path';
import { z } from 'zod';

export const etaPredictionInputSchema = z.object({
  distanceKm: z.number().finite().min(0).max(250),
  mapEtaMin: z.number().finite().min(1).max(600),
  placedAt: z.string().datetime().optional(),
});

export interface EtaModelMeta {
  dataSource: 'real' | 'SYNTHETIC_TEST_DATA';
  realTripCount: number;
  minRealTripsRequired: number;
  trainSamples: number;
  testSamples: number;
  modelMaeMinutes: number;
  mapEtaMaeMinutes: number;
  useOnnxModel: boolean;
  timezone: string;
  features: string[];
  trainedAt: string;
}

export interface EtaServeResult {
  etaMinutes: number;
  source: 'onnx' | 'map_eta_fallback';
  reason: string;
  features: {
    distanceKm: number;
    mapEtaMin: number;
    hour: number;
    dayOfWeek: number;
  };
  modelMeta: EtaModelMeta | null;
}

const DEFAULT_ML_DIR = path.resolve(__dirname, '../../../ml');

export function getNairobiHourAndDow(date: Date): { hour: number; dayOfWeek: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Nairobi',
    hour: 'numeric',
    hour12: false,
    weekday: 'short',
  }).formatToParts(date);

  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '12';
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(hourStr) % 24;
  const dowMap: Record<string, number> = {
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  };
  return { hour, dayOfWeek: dowMap[weekdayStr] ?? 0 };
}

export function readEtaModelMeta(mlDir = DEFAULT_ML_DIR): EtaModelMeta | null {
  try {
    const metaPath = path.join(mlDir, 'eta_model.meta.json');
    if (!fs.existsSync(metaPath)) return null;
    return JSON.parse(fs.readFileSync(metaPath, 'utf8')) as EtaModelMeta;
  } catch {
    return null;
  }
}

export async function predictEtaWithOnnx(
  rawInput: z.input<typeof etaPredictionInputSchema>,
  options: { mlDir?: string; forceOnnxForTest?: boolean } = {},
): Promise<EtaServeResult> {
  const parsed = etaPredictionInputSchema.parse(rawInput);
  const mlDir = options.mlDir ?? DEFAULT_ML_DIR;
  const refDate = parsed.placedAt ? new Date(parsed.placedAt) : new Date();
  const { hour, dayOfWeek } = getNairobiHourAndDow(refDate);
  const features = {
    distanceKm: parsed.distanceKm,
    mapEtaMin: parsed.mapEtaMin,
    hour,
    dayOfWeek,
  };

  const meta = readEtaModelMeta(mlDir);
  const onnxPath = path.join(mlDir, 'eta_model.onnx');

  const canServeOnnx =
    options.forceOnnxForTest === true ||
    Boolean(
      meta &&
        meta.dataSource === 'real' &&
        meta.realTripCount >= meta.minRealTripsRequired &&
        meta.modelMaeMinutes < meta.mapEtaMaeMinutes &&
        meta.useOnnxModel,
    );

  if (!canServeOnnx) {
    const reason = !meta
      ? 'model_not_trained_using_map_eta'
      : meta.dataSource !== 'real' || meta.realTripCount < meta.minRealTripsRequired
      ? 'insufficient_real_trips_using_map_eta'
      : 'onnx_mae_not_lower_than_map_eta';
    return {
      etaMinutes: Math.round(parsed.mapEtaMin * 10) / 10,
      source: 'map_eta_fallback',
      reason,
      features,
      modelMeta: meta,
    };
  }

  if (!fs.existsSync(onnxPath)) {
    return {
      etaMinutes: Math.round(parsed.mapEtaMin * 10) / 10,
      source: 'map_eta_fallback',
      reason: 'onnx_file_missing',
      features,
      modelMeta: meta,
    };
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ort = require('onnxruntime-node');
    const session = await ort.InferenceSession.create(onnxPath);
    const inputName = session.inputNames[0];
    const tensor = new ort.Tensor(
      'float32',
      Float32Array.from([parsed.distanceKm, parsed.mapEtaMin, hour, dayOfWeek]),
      [1, 4],
    );
    const outputMap = await session.run({ [inputName]: tensor });
    const firstKey = session.outputNames[0];
    const rawVal = Number(outputMap[firstKey]?.data?.[0]);
    if (!Number.isFinite(rawVal) || rawVal <= 0) {
      throw new Error('Invalid ONNX output');
    }

    return {
      etaMinutes: Math.round(rawVal * 10) / 10,
      source: 'onnx',
      reason: 'onnx_mae_lower_than_map_eta',
      features,
      modelMeta: meta,
    };
  } catch {
    return {
      etaMinutes: Math.round(parsed.mapEtaMin * 10) / 10,
      source: 'map_eta_fallback',
      reason: 'onnx_runtime_error_fallback',
      features,
      modelMeta: meta,
    };
  }
}
