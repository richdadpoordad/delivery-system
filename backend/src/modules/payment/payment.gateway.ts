import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { env } from '../../config/env';
import { PaymentMethod, PaymentStatus } from '../../types/enums';

export interface InitiatePaymentInput {
  orderId: string;
  method: PaymentMethod;
  returnUrl: string;
}

export interface InitiatePaymentResult {
  checkoutUrl?: string;
  txRef?: string;
  message: string;
}

/**
 * Entry-point: route to the correct gateway based on `method`.
 */
export async function initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
  const payment = await prisma.payment.findUnique({ where: { orderId: input.orderId } });
  if (!payment) throw new AppError(404, 'Payment record not found for this order');
  if (payment.status === PaymentStatus.COMPLETED) throw new AppError(409, 'Order already paid');

  switch (input.method) {
    case PaymentMethod.CHAPA:
      return initiateChapa(input, payment.amount);
    case PaymentMethod.STRIPE:
      return initiateStripe(input, payment.amount);
    case PaymentMethod.TELEBIRR:
      return initiateTelebirr(input, payment.amount);
    case PaymentMethod.CBE:
      return initiateCBE(input, payment.amount);
    case PaymentMethod.CASH_ON_DELIVERY:
      await prisma.payment.update({ where: { orderId: input.orderId }, data: { method: PaymentMethod.CASH_ON_DELIVERY } });
      return { message: 'Cash on delivery confirmed' };
    default:
      throw new AppError(400, 'Unsupported payment method');
  }
}

// ── Chapa ────────────────────────────────────────────────────────────────────
async function initiateChapa(
  { orderId, returnUrl }: InitiatePaymentInput,
  amount: number,
): Promise<InitiatePaymentResult> {
  // In production use the official Chapa SDK / REST API
  const txRef = `BERRY-${orderId}-${Date.now()}`;
  const response = await fetch('https://api.chapa.co/v1/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.CHAPA_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount,
      currency: 'ETB',
      tx_ref: txRef,
      callback_url: `${env.WEBHOOK_BASE_URL}/api/payments/webhook/chapa`,
      return_url: returnUrl,
    }),
  });

  const json = (await response.json()) as { status: string; data: { checkout_url: string } };
  if (json.status !== 'success') throw new AppError(502, 'Chapa init failed');

  await prisma.payment.update({
    where: { orderId },
    data: { method: PaymentMethod.CHAPA, transactionRef: txRef, status: PaymentStatus.PROCESSING },
  });

  return { checkoutUrl: json.data.checkout_url, txRef, message: 'Redirecting to Chapa checkout' };
}

// ── Stripe ───────────────────────────────────────────────────────────────────
async function initiateStripe(
  { orderId, returnUrl }: InitiatePaymentInput,
  amount: number,
): Promise<InitiatePaymentResult> {
  const response = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      amount: Math.round(amount * 100).toString(), // cents
      currency: 'etb',
      metadata: JSON.stringify({ orderId }),
      return_url: returnUrl,
    }),
  });

  const intent = (await response.json()) as { id: string; client_secret: string };
  await prisma.payment.update({
    where: { orderId },
    data: { method: PaymentMethod.STRIPE, transactionRef: intent.id, status: PaymentStatus.PROCESSING },
  });

  return { txRef: intent.client_secret, message: 'Stripe PaymentIntent created' };
}

// ── Telebirr ─────────────────────────────────────────────────────────────────
async function initiateTelebirr(
  { orderId }: InitiatePaymentInput,
  _amount: number,
): Promise<InitiatePaymentResult> {
  // Telebirr USSD push / in-app SDK – stub for integration
  const txRef = `TELEBIRR-${orderId}-${Date.now()}`;
  await prisma.payment.update({
    where: { orderId },
    data: { method: PaymentMethod.TELEBIRR, transactionRef: txRef, status: PaymentStatus.PROCESSING },
  });
  return { txRef, message: 'Telebirr payment initiated – check your phone' };
}

// ── CBE ──────────────────────────────────────────────────────────────────────
async function initiateCBE(
  { orderId }: InitiatePaymentInput,
  _amount: number,
): Promise<InitiatePaymentResult> {
  const txRef = `CBE-${orderId}-${Date.now()}`;
  await prisma.payment.update({
    where: { orderId },
    data: { method: 'CBE_BIRR' as any, transactionRef: txRef, status: PaymentStatus.PROCESSING },
  });
  return { txRef, message: 'CBE Birr payment initiated' };
}
