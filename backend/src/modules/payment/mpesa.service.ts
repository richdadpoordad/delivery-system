import crypto from 'crypto';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';
import { publishRealtime } from '../../lib/realtime';

export interface MpesaConfig {
  mpesaEnv: 'sandbox' | 'production';
  consumerKey: string;
  consumerSecret: string;
  shortCode: string;
  passkey: string;
  accountType: 'PAYBILL' | 'TILL';
  partyB: string;
  callbackUrl: string;
  callbackSecret: string;
  allowLocalhostCallback: boolean;
}

type FetchLike = typeof fetch;

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
  envKey: string;
}

let cachedToken: CachedToken | null = null;

export function clearMpesaTokenCache() {
  cachedToken = null;
}

export function getMpesaBaseUrl(mpesaEnv: 'sandbox' | 'production'): string {
  return mpesaEnv === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

export function readMpesaConfigFromEnv(): MpesaConfig {
  const shortCode = env.MPESA_SHORTCODE.trim();
  const accountType = env.MPESA_ACCOUNT_TYPE;
  const partyB = env.MPESA_PARTY_B.trim() || shortCode;
  return {
    mpesaEnv: env.MPESA_ENV,
    consumerKey: env.MPESA_CONSUMER_KEY.trim(),
    consumerSecret: env.MPESA_CONSUMER_SECRET.trim(),
    shortCode,
    passkey: env.MPESA_PASSKEY.trim(),
    accountType,
    partyB,
    callbackUrl: env.MPESA_CALLBACK_URL.trim().replace(/\/+$/, ''),
    callbackSecret: env.MPESA_CALLBACK_SECRET.trim(),
    allowLocalhostCallback: env.MPESA_ALLOW_LOCALHOST_CALLBACK,
  };
}

export function validateMpesaConfig(cfg: MpesaConfig = readMpesaConfigFromEnv()): MpesaConfig {
  const missing: string[] = [];
  if (!cfg.consumerKey) missing.push('MPESA_CONSUMER_KEY');
  if (!cfg.consumerSecret) missing.push('MPESA_CONSUMER_SECRET');
  if (!cfg.shortCode) missing.push('MPESA_SHORTCODE');
  if (!cfg.passkey) missing.push('MPESA_PASSKEY');
  if (!cfg.callbackUrl) missing.push('MPESA_CALLBACK_URL');
  if (!cfg.callbackSecret) missing.push('MPESA_CALLBACK_SECRET');
  if (cfg.accountType === 'TILL' && !cfg.partyB) missing.push('MPESA_PARTY_B');

  if (missing.length > 0) {
    throw new AppError(
      503,
      `Missing required M-Pesa Daraja configuration: ${missing.join(', ')}.`,
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(cfg.callbackUrl);
  } catch {
    throw new AppError(500, 'MPESA_CALLBACK_URL must be a valid URL.');
  }

  const isLocalhost =
    parsedUrl.hostname === 'localhost' ||
    parsedUrl.hostname === '127.0.0.1' ||
    parsedUrl.hostname === '0.0.0.0';

  if (!cfg.allowLocalhostCallback) {
    if (parsedUrl.protocol !== 'https:' || isLocalhost) {
      throw new AppError(
        500,
        'MPESA_CALLBACK_URL must be a public HTTPS URL (not localhost).',
      );
    }
  }

  return cfg;
}

/**
 * Validate Daraja configuration at server startup when explicitly required or in production M-Pesa mode.
 */
export function assertMpesaStartupConfigIfRequired(): void {
  if (env.MPESA_REQUIRE_CONFIG || env.MPESA_ENV === 'production') {
    validateMpesaConfig();
  }
}

/**
 * Kenya time (Africa/Nairobi, UTC+3) formatted as YYYYMMDDHHmmss.
 */
export function getKenyaTimestamp(date: Date = new Date()): string {
  const nairobiMs = date.getTime() + 3 * 60 * 60 * 1000;
  const d = new Date(nairobiMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}${hh}${min}${ss}`;
}

export function buildStkPassword(shortCode: string, passkey: string, timestamp: string): string {
  return Buffer.from(`${shortCode}${passkey}${timestamp}`).toString('base64');
}

/**
 * Normalize Kenyan M-Pesa phone number to 2547XXXXXXXX or 2541XXXXXXXX.
 */
export function normalizeKenyanMpesaPhone(rawPhone: string): string {
  const cleaned = String(rawPhone || '').trim().replace(/[\s\-()]/g, '');
  const match = cleaned.match(/^(?:\+?254|0)([17]\d{8})$/);
  if (!match) {
    throw new AppError(
      400,
      'Enter a valid Kenyan M-Pesa phone number (e.g. 0712345678, 0112345678, or +254712345678).',
    );
  }
  return `254${match[1]}`;
}

export function mapDarajaResultCode(resultCode: number, fallbackDesc?: string): {
  status: 'COMPLETED' | 'FAILED';
  userMessage: string;
} {
  if (resultCode === 0) {
    return { status: 'COMPLETED', userMessage: 'Payment confirmed.' };
  }
  const messages: Record<number, string> = {
    1: 'Insufficient M-Pesa balance. Top up and try again.',
    1019: 'M-Pesa transaction expired. Please retry.',
    1025: 'Unable to send M-Pesa prompt (limit or network issue). Please retry.',
    1032: 'Payment prompt cancelled on your phone. You can safely retry.',
    1037: 'M-Pesa prompt timed out (phone unreachable). Ensure your phone is unlocked and retry.',
    2001: 'Wrong M-Pesa PIN entered. Please retry carefully.',
  };
  return {
    status: 'FAILED',
    userMessage: messages[resultCode] || fallbackDesc || `M-Pesa payment failed (code ${resultCode}).`,
  };
}

export async function getDarajaAccessToken(
  cfg: MpesaConfig = validateMpesaConfig(),
  fetchFn: FetchLike = fetch,
): Promise<string> {
  const now = Date.now();
  const envKey = `${cfg.mpesaEnv}:${cfg.shortCode}`;
  if (cachedToken && cachedToken.envKey === envKey && cachedToken.expiresAtMs > now + 60_000) {
    return cachedToken.accessToken;
  }

  const creds = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString('base64');
  const url = `${getMpesaBaseUrl(cfg.mpesaEnv)}/oauth/v1/generate?grant_type=client_credentials`;

  let res: Response;
  try {
    res = await fetchFn(url, {
      method: 'GET',
      headers: { Authorization: `Basic ${creds}` },
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new AppError(503, 'Safaricom Daraja service is currently unreachable. Please retry shortly.');
  }

  const json = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: string };
  if (!res.ok || !json.access_token) {
    throw new AppError(502, 'Failed to authenticate with Safaricom Daraja OAuth.');
  }

  const expiresInSec = Math.max(120, Number(json.expires_in || 3599));
  cachedToken = {
    accessToken: json.access_token,
    expiresAtMs: now + expiresInSec * 1000,
    envKey,
  };
  return json.access_token;
}

export function buildStkPushPayload(params: {
  cfg: MpesaConfig;
  phone: string;
  wholeAmount: number;
  orderRef: string;
  timestamp: string;
}) {
  const { cfg, phone, wholeAmount, orderRef, timestamp } = params;
  const transactionType =
    cfg.accountType === 'TILL' ? 'CustomerBuyGoodsOnline' : 'CustomerPayBillOnline';
  const partyB = cfg.accountType === 'TILL' ? cfg.partyB : cfg.shortCode;
  const callbackWithSecret = `${cfg.callbackUrl}/${encodeURIComponent(cfg.callbackSecret)}`;

  return {
    BusinessShortCode: cfg.shortCode,
    Password: buildStkPassword(cfg.shortCode, cfg.passkey, timestamp),
    Timestamp: timestamp,
    TransactionType: transactionType,
    Amount: wholeAmount,
    PartyA: phone,
    PartyB: partyB,
    PhoneNumber: phone,
    CallBackURL: callbackWithSecret,
    AccountReference: orderRef.slice(0, 12),
    TransactionDesc: `Order ${orderRef}`.slice(0, 20),
  };
}

export async function initiateStkPush(
  input: { orderId: string; phone: string },
  requesterId: string,
  requesterRole: string,
  fetchFn: FetchLike = fetch,
) {
  const cfg = validateMpesaConfig();
  const normalizedPhone = normalizeKenyanMpesaPhone(input.phone);

  const order = await prisma.order.findUnique({ where: { id: input.orderId } });
  if (!order) throw new AppError(404, 'Order not found.');
  if (order.customerId !== requesterId && requesterRole !== 'ADMIN' && requesterRole !== 'ADMINISTRATOR') {
    throw new AppError(403, 'You are not authorized to pay for this order.');
  }

  const payment = await prisma.payment.findUnique({ where: { orderId: order.id } });
  if (!payment) throw new AppError(404, 'Payment record not found for this order.');
  if (payment.status === 'COMPLETED' || order.paymentStatus === 'COMPLETED') {
    throw new AppError(409, 'This order has already been paid.');
  }

  // Duplicate-click guard: reuse active STK Push initiated within last 30 seconds
  if (
    payment.status === 'PROCESSING' &&
    payment.transactionRef &&
    Date.now() - payment.updatedAt.getTime() < 30_000
  ) {
    return {
      checkoutRequestId: payment.transactionRef,
      amount: Math.round(Number(order.total)),
      phone: normalizedPhone,
      status: 'WAITING',
      message: 'An M-Pesa prompt was already sent to your phone. Enter your PIN to complete payment.',
    };
  }

  const wholeAmount = Math.round(Number(order.total));
  if (!Number.isFinite(wholeAmount) || wholeAmount < 1) {
    throw new AppError(400, 'Order total must be at least 1 KES.');
  }

  const token = await getDarajaAccessToken(cfg, fetchFn);
  const timestamp = getKenyaTimestamp();
  const payload = buildStkPushPayload({
    cfg,
    phone: normalizedPhone,
    wholeAmount,
    orderRef: order.orderNumber || order.id,
    timestamp,
  });

  const stkUrl = `${getMpesaBaseUrl(cfg.mpesaEnv)}/mpesa/stkpush/v1/processrequest`;
  let res: Response;
  try {
    res = await fetchFn(stkUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new AppError(503, 'Safaricom Daraja is temporarily unavailable. Please retry.');
  }

  const body = (await res.json().catch(() => ({}))) as {
    ResponseCode?: string;
    ResponseDescription?: string;
    CheckoutRequestID?: string;
    MerchantRequestID?: string;
    errorMessage?: string;
  };

  console.info(
    `[M-Pesa STK] orderId=${order.id} merchantRequestId=${body.MerchantRequestID || 'none'} checkoutRequestId=${body.CheckoutRequestID || 'none'} responseCode=${body.ResponseCode || res.status}`,
  );

  if (!res.ok || body.ResponseCode !== '0' || !body.CheckoutRequestID) {
    throw new AppError(502, body.errorMessage || body.ResponseDescription || 'Failed to send M-Pesa STK Push.');
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: 'PROCESSING',
      transactionRef: body.CheckoutRequestID,
      failureReason: null,
      gatewayResponse: {
        merchantRequestId: body.MerchantRequestID,
        checkoutRequestId: body.CheckoutRequestID,
        responseCode: body.ResponseCode,
      },
    },
  });

  return {
    checkoutRequestId: body.CheckoutRequestID,
    merchantRequestId: body.MerchantRequestID,
    amount: wholeAmount,
    phone: normalizedPhone,
    status: 'WAITING',
    message: 'M-Pesa prompt sent. Check your phone and enter your M-Pesa PIN.',
  };
}

export async function queryStkStatus(
  checkoutRequestId: string,
  cfg: MpesaConfig = validateMpesaConfig(),
  fetchFn: FetchLike = fetch,
) {
  const token = await getDarajaAccessToken(cfg, fetchFn);
  const timestamp = getKenyaTimestamp();
  const queryUrl = `${getMpesaBaseUrl(cfg.mpesaEnv)}/mpesa/stkpushquery/v1/query`;

  let res: Response;
  try {
    res = await fetchFn(queryUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: cfg.shortCode,
        Password: buildStkPassword(cfg.shortCode, cfg.passkey, timestamp),
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new AppError(503, 'Safaricom Daraja STK query unavailable.');
  }

  const json = (await res.json().catch(() => ({}))) as {
    ResultCode?: string | number;
    ResultDesc?: string;
    ResponseCode?: string;
    CheckoutRequestID?: string;
  };

  if (!res.ok || json.ResultCode === undefined) {
    return null;
  }

  const resultCode = Number(json.ResultCode);
  console.info(
    `[M-Pesa STK Query] checkoutRequestId=${checkoutRequestId} resultCode=${resultCode}`,
  );
  return {
    resultCode,
    resultDesc: json.ResultDesc || '',
  };
}

export function verifyCallbackSecret(providedSecret: string, expectedSecret: string): boolean {
  if (!providedSecret || !expectedSecret) return false;
  const a = Buffer.from(providedSecret);
  const b = Buffer.from(expectedSecret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function handleDarajaCallback(
  rawBody: any,
  secretFromUrl: string,
  fetchFn: FetchLike = fetch,
) {
  const cfg = validateMpesaConfig();
  if (!verifyCallbackSecret(secretFromUrl, cfg.callbackSecret)) {
    throw new AppError(403, 'Invalid M-Pesa callback secret.');
  }

  const stk = rawBody?.Body?.stkCallback;
  if (!stk || !stk.CheckoutRequestID) {
    throw new AppError(400, 'Malformed M-Pesa callback payload.');
  }

  const checkoutRequestId = String(stk.CheckoutRequestID);
  const callbackResultCode = Number(stk.ResultCode);
  const callbackResultDesc = String(stk.ResultDesc || '');

  console.info(
    `[M-Pesa Callback] checkoutRequestId=${checkoutRequestId} merchantRequestId=${stk.MerchantRequestID || 'none'} resultCode=${callbackResultCode}`,
  );

  const payment = await prisma.payment.findUnique({
    where: { transactionRef: checkoutRequestId },
    include: { order: true },
  });

  if (!payment || !payment.order) {
    return { accepted: true, status: 'UNKNOWN_REFERENCE' };
  }

  // Idempotent guard: already finalized
  if (payment.status === 'COMPLETED') {
    return { accepted: true, status: 'ALREADY_PAID' };
  }

  const items: Array<{ Name: string; Value?: unknown }> = stk.CallbackMetadata?.Item || [];
  const metaValue = (name: string) => items.find((i) => i.Name === name)?.Value;
  const paidAmount = Number(metaValue('Amount') ?? payment.amount);
  const mpesaReceipt = String(metaValue('MpesaReceiptNumber') || '');

  if (callbackResultCode !== 0) {
    const mapped = mapDarajaResultCode(callbackResultCode, callbackResultDesc);
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        failureReason: mapped.userMessage,
        gatewayResponse: { resultCode: callbackResultCode, resultDesc: callbackResultDesc },
      },
    });
    return { accepted: true, status: 'FAILED', reason: mapped.userMessage };
  }

  // Confirm with Daraja STK Query + match whole-number amount before marking COMPLETED
  const expectedAmount = Math.round(Number(payment.order.total));
  if (Math.round(paidAmount) !== expectedAmount) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        failureReason: `Amount mismatch: expected ${expectedAmount}, got ${paidAmount}.`,
      },
    });
    return { accepted: true, status: 'AMOUNT_MISMATCH' };
  }

  const confirmed = await queryStkStatus(checkoutRequestId, cfg, fetchFn).catch(() => null);
  if (confirmed && confirmed.resultCode !== 0) {
    const mapped = mapDarajaResultCode(confirmed.resultCode, confirmed.resultDesc);
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'FAILED', failureReason: mapped.userMessage },
    });
    return { accepted: true, status: 'FAILED', reason: mapped.userMessage };
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'COMPLETED',
        paidAt: new Date(),
        failureReason: null,
        gatewayResponse: {
          resultCode: 0,
          mpesaReceipt,
          amount: paidAmount,
          checkoutRequestId,
        },
      },
    }),
    prisma.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: 'COMPLETED' },
    }),
  ]);

  try {
    publishRealtime({
      type: 'payment.completed',
      userId: payment.order.customerId,
      data: { orderId: payment.orderId, status: 'COMPLETED', receipt: mpesaReceipt },
    });
  } catch {}

  return { accepted: true, status: 'COMPLETED', receipt: mpesaReceipt };
}

export async function getMpesaOrderPaymentStatus(
  orderId: string,
  requesterId: string,
  requesterRole: string,
  fetchFn: FetchLike = fetch,
) {
  const payment = await prisma.payment.findUnique({
    where: { orderId },
    include: { order: true },
  });
  if (!payment || !payment.order) throw new AppError(404, 'Payment record not found.');
  if (payment.order.customerId !== requesterId && requesterRole !== 'ADMIN' && requesterRole !== 'ADMINISTRATOR') {
    throw new AppError(403, 'Forbidden.');
  }

  // If still processing and callback was missed, query Daraja directly
  if (payment.status === 'PROCESSING' && payment.transactionRef) {
    const cfg = readMpesaConfigFromEnv();
    if (cfg.consumerKey && cfg.consumerSecret && cfg.shortCode && cfg.passkey) {
      const queried = await queryStkStatus(payment.transactionRef, cfg, fetchFn).catch(() => null);
      if (queried) {
        if (queried.resultCode === 0) {
          await prisma.$transaction([
            prisma.payment.update({
              where: { id: payment.id },
              data: { status: 'COMPLETED', paidAt: new Date(), failureReason: null },
            }),
            prisma.order.update({
              where: { id: payment.orderId },
              data: { paymentStatus: 'COMPLETED' },
            }),
          ]);
          return { status: 'COMPLETED', failureReason: null };
        } else {
          const mapped = mapDarajaResultCode(queried.resultCode, queried.resultDesc);
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'FAILED', failureReason: mapped.userMessage },
          });
          return { status: 'FAILED', failureReason: mapped.userMessage };
        }
      }
    }
  }

  return {
    status: payment.status,
    failureReason: payment.failureReason,
    paidAt: payment.paidAt,
  };
}
