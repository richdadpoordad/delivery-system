'use client';
import React, { useState } from 'react';
import TopBar from '@/components/dashboard/TopBar';
import Link from 'next/link';

const cartItems = [
  { id: '1', name: 'Firehouse Special Pizza',  size: 'Large',       price: 280, qty: 1, icon: '🍕' },
  { id: '2', name: 'Garlic Bread',             size: 'x2',          price: 80,  qty: 2, icon: '🥖' },
  { id: '3', name: 'Coca-Cola 500ml',          size: 'x1',          price: 40,  qty: 1, icon: '🥤' },
];

const paymentMethods = [
  { id: 'telebirr', label: 'Telebirr',        icon: '📱', sub: 'Ethio Telecom mobile wallet', color: 'cyan' },
  { id: 'cbe',      label: 'CBE Birr',         icon: '🏦', sub: 'Commercial Bank of Ethiopia', color: 'purple' },
  { id: 'chapa',    label: 'Chapa',            icon: '💳', sub: 'Visa · Mastercard · Local',   color: 'orange' },
  { id: 'stripe',   label: 'Stripe',           icon: '🌐', sub: 'International cards',          color: 'sky' },
  { id: 'cod',      label: 'Cash on Delivery', icon: '💵', sub: 'Pay when you receive',         color: 'emerald' },
];

export default function CheckoutPage() {
  const [selectedPayment, setSelectedPayment] = useState('telebirr');
  const [address, setAddress] = useState('Bole, Near Edna Mall, Addis Ababa');
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = 35;
  const total    = subtotal + delivery;

  async function placeOrder() {
    setPlacing(true);
    await new Promise(r => setTimeout(r, 1500));
    setPlacing(false);
    setPlaced(true);
  }

  if (placed) return (
    <div className="min-h-full bg-[#070b13]">
      <TopBar title="Order Placed!" subtitle="Your order has been dispatched" />
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center gap-5">
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-4xl shadow-2xl shadow-emerald-500/30">🎉</div>
        <div>
          <h2 className="font-display font-bold text-2xl text-white mb-2">Order Confirmed!</h2>
          <p className="text-slate-400 max-w-sm text-sm">Your order #2852 has been sent to Firehouse Pizza. Estimated delivery: <strong className="text-cyan-400">35 min</strong>.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard" className="h-11 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 text-black font-bold text-sm flex items-center shadow-lg shadow-cyan-500/20 hover:-translate-y-0.5 transition-all">
            Track Order →
          </Link>
          <Link href="/checkout" onClick={() => setPlaced(false)} className="h-11 px-6 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 font-semibold text-sm flex items-center hover:border-slate-600 transition-all">
            Order Again
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-full bg-[#070b13]">
      <TopBar
        title="Checkout"
        subtitle="Review your cart and confirm payment"
        actions={
          <Link href="/dashboard" className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors font-mono">
            ← Back
          </Link>
        }
      />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* ── Left: cart + delivery + payment ── */}
        <div className="lg:col-span-3 space-y-5">

          {/* Cart items */}
          <div className="bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800">
              <h2 className="font-display font-semibold text-white text-sm flex items-center gap-2">
                🛒 Cart <span className="text-[11px] font-mono text-slate-400">({cartItems.length} items · Firehouse Pizza)</span>
              </h2>
            </div>
            <div className="divide-y divide-slate-800/50">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl flex-shrink-0">{item.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-100 truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{item.size}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm font-bold">−</button>
                    <span className="w-6 text-center text-sm font-bold text-white">{item.qty}</span>
                    <button className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm font-bold">+</button>
                  </div>
                  <p className="text-sm font-bold text-cyan-400 w-16 text-right font-mono flex-shrink-0">ETB {item.price * item.qty}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery address */}
          <div className="bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-lg p-6 space-y-3">
            <h2 className="font-display font-semibold text-white text-sm">📍 Delivery Address</h2>
            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-sm text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 transition-colors"
            />
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Delivery note (optional) — e.g. Gate code, floor number…"
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 resize-none transition-colors"
            />
          </div>

          {/* Payment methods */}
          <div className="bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-lg p-6 space-y-3">
            <h2 className="font-display font-semibold text-white text-sm">💳 Payment Method</h2>
            <div className="space-y-2">
              {paymentMethods.map(pm => (
                <button
                  key={pm.id}
                  onClick={() => setSelectedPayment(pm.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border-2 transition-all duration-150 text-left ${
                    selectedPayment === pm.id
                      ? 'border-cyan-400 bg-cyan-500/10 shadow-sm shadow-cyan-500/10'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <span className="text-xl w-8 text-center flex-shrink-0">{pm.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-100">{pm.label}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{pm.sub}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    selectedPayment === pm.id ? 'border-cyan-400 bg-cyan-400' : 'border-slate-600'
                  }`}>
                    {selectedPayment === pm.id && <div className="w-2 h-2 rounded-full bg-slate-900" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: summary ── */}
        <div className="lg:col-span-2">
          <div className="bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-lg p-6 space-y-5 sticky top-20">
            <h2 className="font-display font-semibold text-white text-sm">Order Summary</h2>

            <div className="space-y-3 text-sm">
              {cartItems.map(i => (
                <div key={i.id} className="flex justify-between text-slate-400">
                  <span className="truncate flex-1">{i.name} ×{i.qty}</span>
                  <span className="font-mono font-medium text-slate-200 ml-4 flex-shrink-0">ETB {i.price * i.qty}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-2 text-sm font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span><span className="text-slate-200">ETB {subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery fee</span><span className="text-slate-200">ETB {delivery}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Discount</span>
                <span className="text-emerald-400">− ETB 0</span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3 flex justify-between">
              <span className="font-display font-bold text-slate-200">Total</span>
              <span className="font-display font-bold text-xl text-cyan-400 font-mono">ETB {total}</span>
            </div>

            {/* Promo */}
            <div className="flex gap-2">
              <input placeholder="Promo code" className="flex-1 px-3 py-2.5 rounded-xl border border-dashed border-slate-700 bg-slate-900/60 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400 transition-colors" />
              <button className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-purple-500/20 hover:text-purple-300 border border-slate-700 text-slate-300 text-sm font-semibold transition-colors">Apply</button>
            </div>

            {/* Place order */}
            <button
              onClick={placeOrder}
              disabled={placing}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-purple-500 hover:-translate-y-0.5 active:scale-[.98] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {placing ? (
                <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Dispatching order…</>
              ) : <>Place Order · ETB {total} →</>}
            </button>

            <p className="text-center text-[11px] text-slate-500 font-mono flex items-center justify-center gap-1">
              🔒 TLS 1.3 · AES-256 · Berry Pay
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
