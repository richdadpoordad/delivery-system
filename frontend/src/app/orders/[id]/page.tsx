'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useSession } from '@/context/SessionContext';
import MpesaStkPayButton from '@/components/payments/MpesaStkPayButton';

interface OrderDetail {
  id: string;
  status: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  deliveryAddress: string;
  paymentMethod: string;
  paymentStatus: string;
  placedAt: string;
  confirmedAt?: string;
  deliveredAt?: string;
  items: Array<{
    id: string;
    productName: string;
    qty: number;
    unitPrice: number;
  }>;
  payment?: {
    id: string;
    transactionRef?: string;
    checkoutUrl?: string;
    status: string;
    paidAt?: string;
  };
}

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading } = useSession();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  const orderId = params.id as string;
  const isSuccess = searchParams.get('success') === 'true';

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated && orderId) {
      loadOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, orderId]);

  // Auto-verify payment if coming from Chapa
  useEffect(() => {
    if (order && order.payment?.transactionRef && order.paymentStatus === 'PENDING') {
      verifyPayment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  const loadOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(String(orderId))}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrder(data);
      } else {
        router.push('/orders');
      }
    } catch (error) {
      console.error('Failed to load order:', error);
      router.push('/orders');
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async () => {
    if (!order?.payment?.transactionRef || verifying) return;

    setVerifying(true);
    try {
      const response = await fetch(
        `/api/payments/chapa/verify/${encodeURIComponent(order.payment.transactionRef)}`,
        { credentials: 'include', cache: 'no-store' }
      );

      if (response.ok) {
        // Reload order to get updated status
        await loadOrder();
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
    } finally {
      setVerifying(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-200',
      PREPARING: 'bg-purple-100 text-purple-800 border-purple-200',
      READY_FOR_PICKUP: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800 border-orange-200',
      DELIVERED: 'bg-green-100 text-green-800 border-green-200',
      CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusSteps = (currentStatus: string) => {
    const steps = [
      { key: 'PENDING', label: 'Order Placed', icon: '' },
      { key: 'CONFIRMED', label: 'Confirmed', icon: '' },
      { key: 'PREPARING', label: 'Preparing', icon: '' },
      { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: '' },
      { key: 'DELIVERED', label: 'Delivered', icon: '' },
    ];

    const statusOrder = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    const currentIndex = statusOrder.indexOf(currentStatus);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: statusOrder[currentIndex] === step.key,
    }));
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !order) return null;

  const statusSteps = getStatusSteps(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#6675A5] shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => router.push('/orders')}
              className="flex items-center text-gray-600 hover:text-emerald-600"
            >
              <svg className="w-6 h-6 mr-2"fill="none"stroke="currentColor"viewBox="0 0 24 24">
                <path strokeLinecap="round"strokeLinejoin="round"strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Orders
            </button>
            <h1 className="text-lg font-bold text-gray-900">Order #{order.id.slice(0, 8)}</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        {isSuccess && order.paymentStatus === 'COMPLETED' && (
          <div className="mb-6 bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
            <div className="text-5xl mb-3"></div>
            <h2 className="text-2xl font-bold text-green-900 mb-2">Order Placed Successfully!</h2>
            <p className="text-green-700">
              Your order has been confirmed and is being prepared.
            </p>
          </div>
        )}

        {/* Payment Pending Warning */}
        {order.paymentStatus === 'PENDING' && (
          <div className="mb-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-3">
              <svg className="w-6 h-6 text-yellow-600"fill="none"stroke="currentColor"viewBox="0 0 24 24">
                <path strokeLinecap="round"strokeLinejoin="round"strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h3 className="font-bold text-yellow-900">Payment Pending</h3>
                <p className="text-sm text-yellow-700">
                  {verifying
                    ? 'Verifying your payment...'
                    : 'Complete your payment to confirm this order'}
                </p>
              </div>
            </div>
            {order.payment?.checkoutUrl && !verifying && (
              <button
                onClick={() => window.location.href = order.payment!.checkoutUrl!}
                className="w-full py-3 px-4 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
              >
                Complete Payment Now
              </button>
            )}
          </div>
        )}

        {/* Order Status Timeline */}
        <div className="bg-[#6675A5] rounded-lg shadow-sm p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-6">Order Status</h2>
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            
            {/* Status Steps */}
            <div className="space-y-6">
              {statusSteps.map((step, index) => (
                <div key={step.key} className="relative flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center text-xl ${
                      step.completed
                        ? 'bg-emerald-100 border-2 border-emerald-600'
                        : 'bg-gray-100 border-2 border-gray-300'
                    }`}
                  >
                    {step.icon}
                  </div>
                  
                  {/* Label */}
                  <div className="flex-1 pt-2">
                    <p
                      className={`font-semibold ${
                        step.completed ? 'text-gray-900' : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.active && (
                      <p className="text-sm text-emerald-600 mt-1">In Progress</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-[#6675A5] rounded-lg shadow-sm p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">Order Items</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">Quantity: {item.qty}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {(item.unitPrice * item.qty).toFixed(2)} ETB
                  </p>
                  <p className="text-sm text-gray-600">
                    {item.unitPrice.toFixed(2)} ETB each
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Total */}
          <div className="border-t mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{order.subtotal.toFixed(2)} ETB</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>{order.deliveryFee.toFixed(2)} ETB</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
              <span>Total</span>
              <span>{order.total.toFixed(2)} ETB</span>
            </div>
          </div>
        </div>

        {/* Delivery & Payment Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#6675A5] rounded-lg shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-3">Delivery Address</h3>
            <p className="text-gray-600">{order.deliveryAddress}</p>
          </div>

          <div className="bg-[#6675A5] rounded-lg shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-3">Payment</h3>
            <p className="text-gray-600 mb-2">
              Method: {order.paymentMethod.replace(/_/g, ' ')}
            </p>
            <p className={`text-sm font-semibold ${
              order.paymentStatus === 'COMPLETED'
                ? 'text-green-600'
                : order.paymentStatus === 'PENDING'
                ? 'text-yellow-600'
                : 'text-red-600'
            }`}>
              Status: {order.paymentStatus}
            </p>
            {order.payment?.paidAt && (
              <p className="text-sm text-gray-500 mt-1">
                Paid: {new Date(order.payment.paidAt).toLocaleString()}
              </p>
            )}
            {order.paymentStatus !== 'COMPLETED' && (
              <div className="mt-4">
                <MpesaStkPayButton
                  orderId={order.id}
                  amountKes={order.total}
                  onPaid={loadOrder}
                />
              </div>
            )}
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 mb-2">Need help with your order?</p>
          <button
            onClick={() => router.push('/support')}
            className="text-emerald-600 hover:text-emerald-700 font-medium"
          >
            Contact Support
          </button>
        </div>
      </main>
    </div>
  );
}
