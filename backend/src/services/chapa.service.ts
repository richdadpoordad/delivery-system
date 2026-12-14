import axios from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';

interface ChapaInitializePaymentParams {
  amount: number;
  currency: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  txRef: string;
  callbackUrl: string;
  returnUrl: string;
  customization?: {
    title?: string;
    description?: string;
    logo?: string;
  };
}

interface ChapaInitializeResponse {
  message: string;
  status: string;
  data: {
    checkout_url: string;
  };
}

interface ChapaVerifyResponse {
  message: string;
  status: string;
  data: {
    first_name: string;
    last_name: string;
    email: string;
    currency: string;
    amount: string;
    charge: string;
    mode: string;
    method: string;
    type: string;
    status: 'success' | 'failed' | 'pending';
    reference: string;
    tx_ref: string;
    customization: {
      title: string;
      description: string;
    };
    created_at: string;
    updated_at: string;
  };
}

export class ChapaService {
  private apiUrl = 'https://api.chapa.co/v1';
  private secretKey: string;

  constructor() {
    this.secretKey = env.CHAPA_SECRET_KEY || '';
    if (!this.secretKey) {
      logger.warn('[ChapaService] ⚠️ CHAPA_SECRET_KEY not configured - payment will not work');
    }
  }

  /**
   * Initialize a payment with Chapa
   * Returns checkout URL for customer to complete payment
   */
  async initializePayment(params: ChapaInitializePaymentParams): Promise<string> {
    try {
      logger.info(`[ChapaService] 💳 Initializing payment for ${params.email} - Amount: ${params.amount} ${params.currency}`);

      const response = await axios.post<ChapaInitializeResponse>(
        `${this.apiUrl}/transaction/initialize`,
        {
          amount: params.amount.toString(),
          currency: params.currency,
          email: params.email,
          first_name: params.firstName,
          last_name: params.lastName,
          phone_number: params.phoneNumber,
          tx_ref: params.txRef,
          callback_url: params.callbackUrl,
          return_url: params.returnUrl,
          customization: params.customization || {
            title: 'Berry Delivery',
            description: 'Food Delivery Payment',
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      if (response.data.status === 'success' && response.data.data.checkout_url) {
        logger.info(`[ChapaService] ✅ Payment initialized - TX Ref: ${params.txRef}`);
        return response.data.data.checkout_url;
      }

      throw new Error(`Chapa initialization failed: ${response.data.message}`);
    } catch (error: any) {
      logger.error(`[ChapaService] ❌ Payment initialization failed:`, error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Payment initialization failed. Please try again.');
    }
  }

  /**
   * Verify a payment transaction
   * Called after customer completes payment or via webhook
   */
  async verifyPayment(txRef: string): Promise<ChapaVerifyResponse['data']> {
    try {
      logger.info(`[ChapaService] 🔍 Verifying payment - TX Ref: ${txRef}`);

      const response = await axios.get<ChapaVerifyResponse>(
        `${this.apiUrl}/transaction/verify/${txRef}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
          },
          timeout: 10000,
        }
      );

      if (response.data.status === 'success') {
        const paymentStatus = response.data.data.status;
        logger.info(`[ChapaService] ✅ Payment verified - Status: ${paymentStatus}`);
        return response.data.data;
      }

      throw new Error(`Payment verification failed: ${response.data.message}`);
    } catch (error: any) {
      logger.error(`[ChapaService] ❌ Payment verification failed:`, error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Payment verification failed');
    }
  }

  /**
   * Check if Chapa is configured
   */
  isConfigured(): boolean {
    return !!this.secretKey && this.secretKey.length > 0;
  }

  /**
   * Generate unique transaction reference
   */
  generateTxRef(orderId: string): string {
    return `BERRY-${orderId}-${Date.now()}`;
  }
}

export const chapaService = new ChapaService();
