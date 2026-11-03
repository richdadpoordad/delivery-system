import React from 'react';
import TopBar from '@/components/dashboard/TopBar';
import StatCard from '@/components/dashboard/StatCard';
import Link from 'next/link';
import type { Order, ActiveOrder } from '@/types/dashboard';

/* ── mock data ── */
const recentOrders: Order[] = [
  { id: '#2851', vendor: 'Firehouse Pizza',   items: '2 items', total: 'ETB 450', status: 'Delivered',  statusColor: 'emerald', time: '2 hrs ago',  icon: '🍕' },
  { id: '#2849', vendor: "Mama's Kitchen",    items: '3 items', total: 'ETB 680', status: 'On the way', statusColor: 'blue',    time: '35 min ago', icon: '🍲' },
  { id: '#2847', vendor: 'Kaldi Coffee',      items: '1 item',  total: 'ETB 120', status: 'Preparing',  statusColor: 'amber',   time: '50 min ago', icon: '☕' },
  { id: '#2840', vendor: 'Shiro Queen',       items: '4 items', total: 'ETB 890', status: 'Delivered',  statusColor: 'emerald', time: 'Yesterday',  icon: '🫕' },
  { id: '#2835', vendor: 'Burger Palace',     items: '2 items', total: 'ETB 540', status: 'Cancelled',  statusColor: 'red',     time: '3 days ago', icon: '🍔' },
];

const statusStyle: Record<string, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25',
  blue:    'bg-sky-500/10 text-sky-400 border border-sky-500/25',
  amber:   'bg-amber-500/10 text-amber-400 border border-amber-500/25',
  red:     'bg-rose-500/10 text-rose-400 border border-rose-500/25',
};

const activeOrder: ActiveOrder = {
  id: '#2849', vendor: "Mama's Kitchen", total: 'ETB 680',
  driver: 'Biruk A.', driverPhone: '+251 911 000 001', eta: '~12 min',
  steps: ['Order Placed', 'Confirmed', 'Preparing', 'Picked Up', 'Delivered'],
  currentStep: 3,
};

export default function CustomerDashboard() {
  return (
    <div className="min-h-full bg-[#070b13]">
      <TopBar
        title="My Dashboard"
        subtitle="Welcome back, Selam 👋 • Berry Delivery UI v2.11"
        actions={
          <Link href="/checkout" className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-sky-500 transition-all duration-200 active:scale-95">
            🛒 New Order
          </Link>
        }
      />

      <div className="p-6 space-y-6">

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Orders"     value="28"        icon="📦" color="cyan"    trend={{ value: '12%', up: true }} />
          <StatCard label="Total Spent"      value="ETB 9,240" icon="💳" color="violet"  trend={{ value: '8%',  up: true }} />
          <StatCard label="Active Orders"    value="1"         icon="🚴" color="blue"    sub="Currently on the way" />
          <StatCard label="Reward Points"    value="1,840 pts" icon="⭐" color="amber"   sub="Redeem on next order" />
        </div>

        {/* ── Active order tracker ── */}
        <div className="bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border border-sky-500/20 shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
              <h2 className="font-display font-semibold text-white text-sm">Active Order {activeOrder.id}</h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">ETA {activeOrder.eta}</span>
          </div>
          <div className="p-6">
            {/* Progress steps */}
            <div className="flex items-center justify-between mb-6">
              {activeOrder.steps.map((s, i) => (
                <React.Fragment key={s}>
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold border-2 transition-all ${
                      i < activeOrder.currentStep  ? 'bg-cyan-500 border-cyan-500 text-black shadow-lg shadow-cyan-500/25' :
                      i === activeOrder.currentStep ? 'bg-[#0d1424] border-cyan-400 text-cyan-400 shadow-md shadow-cyan-500/20' :
                      'bg-slate-900 border-slate-700 text-slate-500'
                    }`}>
                      {i < activeOrder.currentStep ? '✓' : i + 1}
                    </div>
                    <span className={`text-[10px] font-mono text-center leading-tight max-w-[60px] ${i <= activeOrder.currentStep ? 'text-slate-200' : 'text-slate-500'}`}>
                      {s}
                    </span>
                  </div>
                  {i < activeOrder.steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 rounded-full mb-5 ${i < activeOrder.currentStep ? 'bg-gradient-to-r from-cyan-400 to-sky-500' : 'bg-slate-800'}`} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Driver info */}
            <div className="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-xl px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">B</div>
                <div>
                  <p className="text-sm font-semibold text-white">{activeOrder.driver}</p>
                  <p className="text-[11px] text-slate-400 font-mono">Your delivery courier</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a href={`tel:${activeOrder.driverPhone}`}
                  className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center hover:bg-emerald-500/20 transition-colors text-base">
                  📞
                </a>
                <button className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center hover:bg-cyan-500/20 transition-colors text-base">
                  💬
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Recent orders ── */}
        <div className="bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-semibold text-white text-sm">Order History</h2>
            <button className="text-xs text-cyan-400 font-mono font-medium hover:text-cyan-300 transition-colors">View all →</button>
          </div>
          <div className="divide-y divide-slate-800/50">
            {recentOrders.map(order => (
              <div key={order.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xl flex-shrink-0">{order.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-100 truncate">{order.vendor}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{order.items} · {order.time}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-white">{order.total}</p>
                  <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-lg ${statusStyle[order.statusColor]}`}>
                    {order.status}
                  </span>
                </div>
                <button className="p-1.5 rounded-lg text-slate-600 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ── Quick actions ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: '🔄', label: 'Reorder Last',  color: 'hover:border-cyan-400/50 hover:bg-cyan-500/5' },
            { icon: '🏠', label: 'Add Address',   color: 'hover:border-purple-400/50 hover:bg-purple-500/5' },
            { icon: '💳', label: 'Add Payment',   color: 'hover:border-emerald-400/50 hover:bg-emerald-500/5' },
            { icon: '🎁', label: 'Redeem Points', color: 'hover:border-amber-400/50 hover:bg-amber-500/5' },
          ].map(a => (
            <button key={a.label} className={`flex flex-col items-center gap-2.5 p-5 bg-[#0d1424]/80 rounded-2xl border border-slate-800 shadow-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${a.color}`}>
              <span className="text-2xl">{a.icon}</span>
              <span className="text-xs font-mono font-semibold text-slate-300">{a.label}</span>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
