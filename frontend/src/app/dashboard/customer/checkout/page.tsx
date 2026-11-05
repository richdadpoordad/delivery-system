'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

export default function CheckoutPage() {
  const [step, setStep] = useState<'address' | 'payment' | 'confirm'>('address');
  const [address, setAddress] = useState('Bole Medhanialem, House 42');
  const [deliveryTime, setDeliveryTime] = useState('now');
  const [paymentMethod, setPaymentMethod] = useState('telebirr');
  const [notes, setNotes] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />
      <main className="lg:ml-64">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Checkout</h1>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Steps */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step Indicator */}
              <div className="flex items-center gap-4 mb-8">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${step === 'address' || step === 'payment' || step === 'confirm' ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                  1
                </div>
                <div className="flex-1 h-1 bg-slate-200"></div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${step === 'payment' || step === 'confirm' ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                  2
                </div>
                <div className="flex-1 h-1 bg-slate-200"></div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${step === 'confirm' ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                  3
                </div>
              </div>

              {/* Address Step */}
              {step === 'address' && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Delivery Address</h2>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    rows={3}
                  />
                  <div>
                    <label className="block text-sm font-bold mb-2">Delivery Time</label>
                    <select value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
                      <option value="now">Deliver Now</option>
                      <option value="later">Deliver Later</option>
                    </select>
                  </div>
                  <textarea
                    placeholder="Add delivery instructions (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    rows={2}
                  />
                  <button onClick={() => setStep('payment')} className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg">
                    Continue to Payment →
                  </button>
                </div>
              )}

              {/* Payment Step */}
              {step === 'payment' && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Payment Method</h2>
                  {['telebirr', 'chapa', 'card', 'cash'].map((method) => (
                    <label key={method} className="flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/20" style={{ borderColor: paymentMethod === method ? '#10b981' : '#e2e8f0' }}>
                      <input type="radio" name="payment" value={method} checked={paymentMethod === method} onChange={(e) => setPaymentMethod(e.target.value)} className="w-4 h-4" />
                      <span className="font-semibold text-slate-900 dark:text-white capitalize">{method === 'telebirr' ? '📱 Telebirr' : method === 'chapa' ? '🔐 Chapa' : method === 'card' ? '💳 Card' : '💵 Cash on Delivery'}</span>
                    </label>
                  ))}
                  <div className="flex gap-2">
                    <button onClick={() => setStep('address')} className="flex-1 px-6 py-3 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold rounded-lg">
                      ← Back
                    </button>
                    <button onClick={() => setStep('confirm')} className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg">
                      Review Order →
                    </button>
                  </div>
                </div>
              )}

              {/* Confirm Step */}
              {step === 'confirm' && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Confirm Order</h2>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-2 text-sm">
                    <p><span className="font-bold">Address:</span> {address}</p>
                    <p><span className="font-bold">Time:</span> {deliveryTime}</p>
                    <p><span className="font-bold">Payment:</span> {paymentMethod.toUpperCase()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setStep('payment')} className="flex-1 px-6 py-3 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold rounded-lg">
                      ← Back
                    </button>
                    <button className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg">
                      Place Order 🎉
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 h-fit">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold">ETB 890</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className="font-bold">ETB 100</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee</span>
                  <span className="font-bold">ETB 50</span>
                </div>
                <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-lg">ETB 1,040</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
