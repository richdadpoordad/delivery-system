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
export async function initiatePayment(
  input: InitiatePaymentInput,
  requesterId: string,
  requesterRole: string,
): Promise<InitiatePaymentResult> {
  const order = await prisma.order.findUnique({ where: { id: input.orderId } });
  if (!order) throw new AppError(404, 'Order not found');
  if (order.customerId !== requesterId && requesterRole !== 'ADMIN') {
    throw new AppError(403, 'You are not authorized to initiate payment for this order');
  }

  const payment = await prisma.payment.findUnique({ where: { orderId: input.orderId } });
  if (!payment) throw new AppError(404, 'Payment record not found for this order');
  if (payment.status === PaymentStatus.COMPLETED) throw new AppError(409, 'Order already paid');

  switch (input.method) {
    case PaymentMethod.CHAPA:
      return initiateChapa(input, payment.amount);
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

  if (!env.CHAPA_SECRET_KEY) {
    throw new AppError(500, 'Chapa secret key not configured');
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { customer: { select: { email: true, fullName: true } } },
  });

  const [firstName, ...restName] = (order?.customer?.fullName || 'Berry Customer').split(' ');
  const lastName = restName.join(' ') || 'User';

  const response = await fetch('https://api.chapa.co/v1/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.CHAPA_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(Number(amount)),
      currency: 'ETB',
      email: order?.customer?.email || undefined,
      first_name: firstName,
      last_name: lastName,
      tx_ref: txRef,
      callback_url: `${env.WEBHOOK_BASE_URL.replace(/\/$/, '')}/api/payments/chapa/webhook`,
      return_url: returnUrl,
    }),
  });

  const json = (await response.json().catch(() => ({}))) as {
    status?: string;
    message?: string;
    data?: { checkout_url?: string };
  };
  if (!response.ok || json.status !== 'success' || !json.data?.checkout_url) {
    throw new AppError(502, json.message || 'Chapa payment initialization failed');
  }

  await prisma.payment.update({
    where: { orderId },
    data: {
      method: PaymentMethod.CHAPA,
      transactionRef: txRef,
      checkoutUrl: json.data.checkout_url,
      status: PaymentStatus.PROCESSING,
      failureReason: null,
    },
  });

  return { checkoutUrl: json.data.checkout_url, txRef, message: 'Redirecting to Chapa checkout' };
}

// ── Telebirr (NOT IMPLEMENTED) ───────────────────────────────────────────────
async function initiateTelebirr(
  _input: InitiatePaymentInput,
  _amount: number,
): Promise<InitiatePaymentResult> {
  throw new AppError(501, 'Telebirr payment integration is not implemented yet.');
}

// ── CBE (NOT IMPLEMENTED) ────────────────────────────────────────────────────
async function initiateCBE(
  _input: InitiatePaymentInput,
  _amount: number,
): Promise<InitiatePaymentResult> {
  throw new AppError(501, 'CBE Birr payment integration is not implemented yet.');
}
