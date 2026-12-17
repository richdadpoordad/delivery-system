'use client';



import CustomerHeader from '@/components/dashboard/CustomerHeader';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';
import ScreenshotUpload from '@/components/checkout/ScreenshotUpload';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  applyPromoCode,
  CustomerCartItem,
  getActiveDeliveryAddress,
  getActivePromo,
  getCustomerCart,
  placeCustomerOrder,
} from '@/lib/customer-store';
import { MapPin, CreditCard, Clock, ShoppingBag, Gift, ArrowRight, Check, AlertCircle } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Address {
  id: string;
  label: string;
  full: string;
  phone: string;
}

interface PaymentMethod {
  id: string;
  type: string;
  label: string;
  last4?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Review, 4: Screenshot Upload, 5: Success
  const [selectedAddress, setSelectedAddress] = useState('1');
  const [selectedPayment, setSelectedPayment] = useState('1');
  const [deliveryTime, setDeliveryTime] = useState('asap');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [placedOrderTotal, setPlacedOrderTotal] = useState(0);
  const [paymentProofOrders, setPaymentProofOrders] = useState<Array<{ id: string; amount: number }>>([]);
  const [uploadedProofOrderIds, setUploadedProofOrderIds] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CustomerCartItem[]>([]);
  const [discountPct, setDiscountPct] = useState(0);
  const [needsScreenshot, setNeedsScreenshot] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const idempotencyKeys = useRef(new Map<string, string>());

  useEffect(() => {
    setCartItems(getCustomerCart());
    const activePromo = getActivePromo();
    if (activePromo) {
      setPromoCode(activePromo.code);
      setPromoApplied(true);
      setDiscountPct(activePromo.discountPct);
    }
  }, []);

  const addresses: Address[] = [
    {
      id: '1',
      label: '🏠 Home',
      full: 'Bole Road, Building 42, Apt 5B, Near Edna Mall',
      phone: '+251 911 234 567'
    },
    {
      id: '2',
      label: '💼 Office',
      full: 'CMC Road, 7th Floor, Office 705, Kazanchis',
      phone: '+251 911 234 567'
    }
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: '1',
      type: 'chapa',
      label: 'Chapa (Card/Mobile Money)'
    },
    {
      id: '2',
      type: 'telebirr',
      label: 'Telebirr'
    },
    {
      id: '3',
      type: 'cbebirr',
      label: 'CBE Birr'
    },
    {
      id: '4',
      type: 'cash',
      label: 'Cash on Delivery'
    }
  ];

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cartItems.length > 0 ? 40 : 0;
  const discount = promoApplied ? Math.round(subtotal * (discountPct || 0.2)) : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const handleApplyPromo = () => {
    const res = applyPromoCode(promoCode);
    if (res.valid) {
      setPromoApplied(true);
      setDiscountPct(res.discountPct);
    }
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setCheckoutError(null);
    const chosenAddress =
      addresses.find((a) => a.id === selectedAddress)?.full || getActiveDeliveryAddress();
    const chosenPayment =
      paymentMethods.find((p) => p.id === selectedPayment)?.label || 'Chapa';

    // Determine if manual payment needs screenshot
    const selectedPaymentType = paymentMethods.find((p) => p.id === selectedPayment)?.type;
    const manualPaymentTypes = ['telebirr', 'cbebirr'];
    const requiresScreenshot = manualPaymentTypes.includes(selectedPaymentType || '');

    // Try to place a real order on the backend for catalog items (with product/vendor IDs)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const paymentEnum: Record<string, string> = {
        'Chapa (Card/Mobile Money)': 'CHAPA',
        'Telebirr': 'TELEBIRR',
        'CBE Birr': 'CBE_BIRR',
        'Cash on Delivery': 'CASH_ON_DELIVERY',
      };

      // Group orderable items by vendor (backend orders are per-vendor)
      const byVendor = new Map<string, { productId: string; quantity: number }[]>();
      for (const item of cartItems) {
        if (!item.productId || !item.vendorId) continue;
        const list = byVendor.get(item.vendorId) || [];
        list.push({ productId: item.productId, quantity: item.quantity });
        byVendor.set(item.vendorId, list);
      }

      if (byVendor.size === 0 || cartItems.some((item) => !item.productId || !item.vendorId)) {
        throw new Error('Your cart contains items that are no longer available. Please add them again from the catalog.');
      }
      if (selectedPaymentType === 'chapa' && byVendor.size > 1) {
        throw new Error('Chapa checkout supports one vendor per payment. Please place separate orders for each vendor.');
      }

      const createdOrders: Array<{ id: string; vendorId: string; amount: number; checkoutUrl?: string }> = [];
      for (const [vendorId, items] of byVendor) {
        let idempotencyKey = idempotencyKeys.current.get(vendorId);
        if (!idempotencyKey) {
          idempotencyKey = `web-${crypto.randomUUID()}`;
          idempotencyKeys.current.set(vendorId, idempotencyKey);
        }
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            idempotencyKey,
            vendorId,
            deliveryAddress: chosenAddress,
            notes: specialInstructions || undefined,
            items,
            paymentMethod: paymentEnum[chosenPayment] || 'CASH_ON_DELIVERY',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || data?.error || 'Unable to place your order. Please try again.');
        }
        if (!data?.data?.id) throw new Error('The server did not confirm the order. Please check your order history.');
        const amount = Number(data.data.payment?.amount);
        if (!Number.isFinite(amount) || amount <= 0) {
          throw new Error('The server did not return a valid payment amount for your order.');
        }
        createdOrders.push({
          id: data.data.id,
          vendorId,
          amount,
          checkoutUrl: data.data.payment?.checkoutUrl || undefined,
        });
      }

      for (const order of createdOrders) {
        placeCustomerOrder({
          id: order.id,
          status: 'pending',
          items: cartItems.filter((item) => item.vendorId === order.vendorId),
          total: order.amount,
          deliveryAddress: chosenAddress,
          paymentMethod: chosenPayment,
        });
      }

      if (selectedPaymentType === 'chapa') {
        const checkoutUrl = createdOrders[0]?.checkoutUrl;
        if (!checkoutUrl) {
          throw new Error('Chapa could not start the payment. Your order is saved; retry from your order history.');
        }
        idempotencyKeys.current.clear();
        window.location.assign(checkoutUrl);
        return;
      }

      setOrderId(createdOrders.map((order) => order.id).join(', '));
      setPlacedOrderTotal(createdOrders.reduce((sum, order) => sum + order.amount, 0));
      setPaymentProofOrders(createdOrders.map(({ id, amount }) => ({ id, amount })));
      setUploadedProofOrderIds([]);
      setNeedsScreenshot(requiresScreenshot);
      
      // If manual payment, show screenshot upload; otherwise show success
      setStep(requiresScreenshot ? 4 : 5);
      idempotencyKeys.current.clear();
      setIsProcessing(false);
      return;
    } catch (error) {
      console.error('Order placement error:', error);
      setCheckoutError(error instanceof Error ? error.message : 'Unable to place your order. Please try again.');
      setIsProcessing(false);
      return;
    }
  };

  // Step 4: Screenshot Upload (for manual payments)
  if (step === 4 && needsScreenshot) {
    const selectedPaymentMethod = paymentMethods.find((p) => p.id === selectedPayment);
    const paymentMethodEnum = selectedPaymentMethod?.type === 'telebirr' ? 'TELEBIRR' : 'CBE_BIRR';

    return (
      <div className="min-h-screen bg-[#f8f9fb] text-slate-900 pl-6 lg:pl-64 pr-6 py-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 mb-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Order Placed — Payment Proof Required
              </h1>
              <p className="text-gray-600">Order ID(s): <span className="font-mono text-sm">{orderId}</span></p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-semibold mb-1">Payment Verification Required</p>
                  <p>Please complete your payment using {selectedPaymentMethod?.label} and upload a screenshot of the transaction for verification.</p>
                </div>
              </div>
            </div>
            <p className="mb-4 text-sm text-gray-600" aria-live="polite">
              Payment proofs uploaded: {uploadedProofOrderIds.length} of {paymentProofOrders.length}
            </p>

            <div className="space-y-5">
              {paymentProofOrders.map((order) => (
                <ScreenshotUpload
                  key={order.id}
                  orderId={order.id}
                  amount={order.amount}
                  paymentMethod={paymentMethodEnum as any}
                  onUploadSuccess={() => {
                    setUploadedProofOrderIds((uploaded) => {
                      const next = [...new Set([...uploaded, order.id])];
                      if (paymentProofOrders.every((proofOrder) => next.includes(proofOrder.id))) {
                        setStep(5);
                      }
                      return next;
                    });
                  }}
                />
              ))}
            </div>
          </div>

          <button
            onClick={() => router.push('/dashboard/customer/orders')}
            className="w-full py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
          >
            View Order History
          </button>
        </div>
      </div>
    );
  }

  // Step 5: Success
  if (step === 5) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] text-slate-900 pl-6 lg:pl-64 pr-6 py-6 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
            <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <Check className="w-12 h-12 text-white" />
            </div>
            
            <h1 className="text-4xl font-bold text-gray-800 mb-3">🎉 Order Placed Successfully!</h1>
            <p className="text-xl text-gray-600 mb-8">We’ll notify you when the vendor confirms your order.</p>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6 mb-8">
              <div className="text-sm text-gray-600 mb-2">Order ID</div>
              <div className="text-3xl font-bold text-green-600 font-mono">{orderId}</div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-50 rounded-2xl p-4">
                <div className="text-sm text-gray-600 mb-1">Estimated Delivery</div>
                <div className="text-2xl font-bold text-gray-800">25-35 min</div>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <div className="text-sm text-gray-600 mb-1">Order Total</div>
                <div className="text-2xl font-bold text-green-600">ETB {placedOrderTotal}</div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => window.location.href = '/dashboard/customer/tracking'}
                className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                📍 Track Your Order
              </button>
              <button
                onClick={() => window.location.href = '/dashboard/customer/orders'}
                className="w-full py-4 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
              >
                View Order History
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
            🛒 Checkout
          </h1>
          <p className="text-gray-600">Complete your order in {step} of 3 steps</p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: 'Delivery', icon: MapPin },
              { num: 2, label: 'Payment', icon: CreditCard },
              { num: 3, label: 'Review', icon: Check }
            ].map((s, idx) => (
              <div key={s.num} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                    step >= s.num
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}>
                    {step > s.num ? <Check className="w-6 h-6" /> : <s.icon className="w-6 h-6" />}
                  </div>
                  <div className={`mt-2 text-sm font-semibold ${
                    step >= s.num ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    {s.label}
                  </div>
                </div>
                {idx < 2 && (
                  <div className={`h-1 flex-1 mx-4 rounded-full transition-all ${
                    step > s.num ? 'bg-green-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Delivery Address */}
            {step === 1 && (
              <>
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">📍 Delivery Address</h2>
                  <div className="space-y-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddress(addr.id)}
                        className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                          selectedAddress === addr.id
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            selectedAddress === addr.id
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-300'
                          }`}>
                            {selectedAddress === addr.id && <Check className="w-4 h-4 text-white" />}
                          </div>
                          <div className="flex-1">
                            <div className="font-bold text-gray-800 mb-1">{addr.label}</div>
                            <div className="text-gray-600 text-sm mb-2">{addr.full}</div>
                            <div className="text-gray-500 text-sm">📞 {addr.phone}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">⏰ Delivery Time</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setDeliveryTime('asap')}
                      className={`p-4 rounded-2xl border-2 transition-all ${
                        deliveryTime === 'asap'
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <Clock className="w-6 h-6 mx-auto mb-2 text-green-600" />
                      <div className="font-bold text-gray-800">ASAP</div>
                      <div className="text-sm text-gray-600">25-35 min</div>
                    </button>
                    <button
                      onClick={() => setDeliveryTime('scheduled')}
                      className={`p-4 rounded-2xl border-2 transition-all ${
                        deliveryTime === 'scheduled'
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <Clock className="w-6 h-6 mx-auto mb-2 text-green-600" />
                      <div className="font-bold text-gray-800">Schedule</div>
                      <div className="text-sm text-gray-600">Pick a time</div>
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  Continue to Payment
                  <ArrowRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Step 2: Payment Method */}
            {step === 2 && (
              <>
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">💳 Payment Method</h2>
                  <div className="space-y-4">
                    {paymentMethods.map((pm) => (
                      <div
                        key={pm.id}
                        onClick={() => setSelectedPayment(pm.id)}
                        className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                          selectedPayment === pm.id
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            selectedPayment === pm.id
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-300'
                          }`}>
                            {selectedPayment === pm.id && <Check className="w-4 h-4 text-white" />}
                          </div>
                          <div className="flex-1">
                            <div className="font-bold text-gray-800">{pm.label}</div>
                          </div>
                          <div className="text-2xl">
                            {pm.type === 'chapa' ? '💳' : pm.type === 'telebirr' ? '📱' : pm.type === 'cbebirr' ? '🏦' : '💵'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-4 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    Review Order
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
                {checkoutError && (
                  <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {checkoutError}
                  </div>
                )}
              </>
            )}

            {/* Step 3: Review Order */}
            {step === 3 && (
              <>
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Order Summary</h2>
                  
                  {/* Items */}
                  <div className="space-y-4 mb-6">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">{item.name}</div>
                          <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                        </div>
                        <div className="font-bold text-gray-800">ETB {item.price * item.quantity}</div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Details */}
                  <div className="border-t-2 border-gray-100 pt-6 mb-6">
                    <div className="flex items-start gap-3 mb-4">
                      <MapPin className="w-5 h-5 text-green-600 mt-1" />
                      <div>
                        <div className="font-semibold text-gray-800 mb-1">Delivery Address</div>
                        <div className="text-sm text-gray-600">
                          {addresses.find(a => a.id === selectedAddress)?.full}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CreditCard className="w-5 h-5 text-green-600 mt-1" />
                      <div>
                        <div className="font-semibold text-gray-800 mb-1">Payment Method</div>
                        <div className="text-sm text-gray-600">
                          {paymentMethods.find(p => p.id === selectedPayment)?.label}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Special Instructions */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors resize-none"
                      placeholder="Add delivery notes, dietary requirements, etc."
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-4 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                    className="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      '🎉 Place Order'
                    )}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">💰 Order Total</h3>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">ETB {subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="font-semibold">ETB {deliveryFee}</span>
                </div>
                {promoApplied && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-semibold">- ETB {discount}</span>
                  </div>
                )}
                <div className="border-t-2 border-gray-200 pt-3 flex justify-between text-lg font-bold text-gray-800">
                  <span>Total</span>
                  <span className="text-green-600">ETB {total}</span>
                </div>
              </div>

              {!promoApplied && (
                <div className="mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="Promo code"
                      className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                    />
                    <button
                      onClick={handleApplyPromo}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all"
                    >
                      Apply
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Try: SAVE50</p>
                </div>
              )}

              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <Gift className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <div className="font-semibold text-green-900 text-sm mb-1">
                      Earn 25 Reward Points
                    </div>
                    <div className="text-xs text-green-700">
                      You'll earn points with this order
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
      </div>
    </div>
  );
}
