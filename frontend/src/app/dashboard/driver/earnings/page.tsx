'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Calendar, Download, Filter, ChevronDown } from 'lucide-react';

export default function DriverEarningsPage() {
  const [period, setPeriod] = useState('week');
  const [showFilter, setShowFilter] = useState(false);
  const [dayFilter, setDayFilter] = useState('');
  const [expandedDays, setExpandedDays] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);

  interface EarningRow {
    id: string;
    time: string;
    distance: string;
    base: number;
    tip: number;
    bonus: number;
    total: number;
  }
  interface DayRow {
    day: string;
    deliveries: number;
    earnings: number;
    tips: number;
    bonus: number;
  }

  const [earningsData, setEarningsData] = useState({
    today: { amount: 0, deliveries: 0 },
    week: { amount: 0, deliveries: 0 },
    month: { amount: 0, deliveries: 0 },
    total: { amount: 0, deliveries: 0 },
  });
  const [dailyBreakdown, setDailyBreakdown] = useState<DayRow[]>([]);
  const [recentEarnings, setRecentEarnings] = useState<EarningRow[]>([]);
  const [totals, setTotals] = useState({ base: 0, tips: 0, bonus: 0 });
  const [loading, setLoading] = useState(true);

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const headers: Record<string, string> = {};
        const token = localStorage.getItem('access_token');
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const [statsRes, ordersRes] = await Promise.all([
          apiFetch('/api/driver/stats', { headers, credentials: 'include' }),
          apiFetch('/api/driver/orders', { headers, credentials: 'include' }),
        ]);
        const stats = (await statsRes.json().catch(() => ({}))).data || {};
        const orders: any[] = (await ordersRes.json().catch(() => ({}))).data || [];
        const delivered: any[] = orders.filter((o: any) => o.status === 'DELIVERED');
        const value = (o: any) => Number(o.deliveryFee || 0) + Number(o.tip || 0);
        const now = Date.now();
        const inRange = (o: any, ms: number) => o.deliveredAt && now - new Date(o.deliveredAt).getTime() <= ms;
        const sum = (list: any[]) => list.reduce((acc: number, o: any) => acc + value(o), 0);
        const dayMs = 86400000;
        const data = {
          today: { amount: sum(delivered.filter((o) => inRange(o, dayMs))), deliveries: delivered.filter((o) => inRange(o, dayMs)).length },
          week: { amount: sum(delivered.filter((o) => inRange(o, 7 * dayMs))), deliveries: delivered.filter((o) => inRange(o, 7 * dayMs)).length },
          month: { amount: sum(delivered.filter((o) => inRange(o, 30 * dayMs))), deliveries: delivered.filter((o) => inRange(o, 30 * dayMs)).length },
          total: { amount: Number(stats.totalEarnings || sum(delivered)), deliveries: Number(stats.totalDeliveries || delivered.length) },
        };
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const breakdown = days.map((day) => {
          const list = delivered.filter((o) => new Date(o.deliveredAt || o.placedAt).getDay() === days.indexOf(day));
          return {
            day,
            deliveries: list.length,
            earnings: list.reduce((acc: number, o: any) => acc + Number(o.deliveryFee || 0), 0),
            tips: list.reduce((acc: number, o: any) => acc + Number(o.tip || 0), 0),
            bonus: 0,
          };
        });
        const rows: EarningRow[] = delivered.slice(0, 20).map((o: any) => ({
          id: String(o.id),
          time: o.deliveredAt ? new Date(o.deliveredAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '',
          distance: '—',
          base: Number(o.deliveryFee || 0),
          tip: Number(o.tip || 0),
          bonus: 0,
          total: value(o),
        }));
        setEarningsData(data);
        setDailyBreakdown(breakdown);
        setRecentEarnings(rows);
        setTotals({
          base: delivered.reduce((acc: number, o: any) => acc + Number(o.deliveryFee || 0), 0),
          tips: delivered.reduce((acc: number, o: any) => acc + Number(o.tip || 0), 0),
          bonus: 0,
        });
      } catch {
        // keep empty state
      } finally {
        if (!cancelled) { setLoading(false); setLastUpdated(new Date()); }
      }
    }
    load();
    const t = setInterval(load, 60000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  const filteredDailyBreakdown = dailyBreakdown.filter((day) =>
    day.day.toLowerCase().includes(dayFilter.trim().toLowerCase()),
  );

  const toggleDay = (day: string) => {
    setExpandedDays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day],
    );
  };

  const exportEarnings = () => {
    const rows = [
      ['Type', 'Name', 'Deliveries', 'Base', 'Tips', 'Bonus', 'Total'],
      ...dailyBreakdown.map((day) => [
        'Daily',
        day.day,
        String(day.deliveries),
        String(day.earnings),
        String(day.tips),
        String(day.bonus),
        String(day.earnings + day.tips + day.bonus),
      ]),
      ...recentEarnings.map((item) => [
        'Order',
        item.id,
        '1',
        String(item.base),
        String(item.tip),
        String(item.bonus),
        String(item.total),
      ]),
    ];
    const csv = rows.map((row) => row.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `berry-driver-earnings-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const visibleEarnings = showAll ? recentEarnings : recentEarnings.slice(0, 5);

  return (
    <DriverShell breadcrumb="Earnings">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Earnings</h1>
          <p className="text-gray-600">Track your income and performance</p>
        </div>

        {/* Period Selector */}
        <div className="flex flex-wrap gap-3 mb-6">
          {['today', 'week', 'month', 'total'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                period === p
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-emerald-50'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-100 rounded-lg p-3">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
              <span className="text-emerald-600 text-sm font-semibold">Live</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {earningsData[period as keyof typeof earningsData].amount} ETB
            </div>
            <div className="text-gray-600 text-sm">Total Earnings</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-teal-100 rounded-lg p-3">
                <TrendingUp className="w-6 h-6 text-teal-600" />
              </div>
              <span className="text-teal-600 text-sm font-semibold">Live</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {earningsData[period as keyof typeof earningsData].deliveries}
            </div>
            <div className="text-gray-600 text-sm">Deliveries</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-cyan-100 rounded-lg p-3">
                <DollarSign className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {(earningsData[period as keyof typeof earningsData].amount / 
                earningsData[period as keyof typeof earningsData].deliveries).toFixed(0)} ETB
            </div>
            <div className="text-gray-600 text-sm">Average per Delivery</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 rounded-lg p-3">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{totals.tips} ETB</div>
            <div className="text-emerald-100 text-sm">Tips Received</div>
          </div>
        </div>

        {/* Daily Breakdown Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Daily Breakdown</h2>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setShowFilter((current) => !current)}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-all flex items-center space-x-2"
              >
                <Filter className="w-4 h-4" />
                <span>Filter</span>
              </button>
              <button
                type="button"
                onClick={exportEarnings}
                className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-all flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            </div>
          </div>

          {showFilter && (
            <input
              type="search"
              value={dayFilter}
              onChange={(event) => setDayFilter(event.target.value)}
              placeholder="Filter by day (e.g. Friday)"
              className="mb-5 w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              autoFocus
            />
          )}

          <div className="space-y-4">
            {filteredDailyBreakdown.map((day, index) => {
              const total = day.earnings + day.tips + day.bonus;
              const maxTotal = Math.max(...dailyBreakdown.map(d => d.earnings + d.tips + d.bonus));
              const percentage = (total / maxTotal) * 100;

              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900 w-24">{day.day}</span>
                    <span className="text-gray-600 text-sm w-32">{day.deliveries} deliveries</span>
                    <div className="flex-1 mx-4">
                      <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3"
                          style={{ width: `${percentage}%` }}
                        >
                          <span className="text-white text-sm font-semibold">{total} ETB</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDay(day.day)}
                      className="text-emerald-600 hover:text-emerald-700"
                      aria-label={`${expandedDays.includes(day.day) ? 'Hide' : 'Show'} ${day.day} details`}
                    >
                      <ChevronDown
                        className={`w-5 h-5 transition-transform ${expandedDays.includes(day.day) ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>
                  {expandedDays.includes(day.day) && (
                    <div className="ml-28 mr-10 grid grid-cols-3 gap-3 text-xs text-gray-600">
                      <span>Base: {day.earnings} ETB</span>
                      <span>Tips: {day.tips} ETB</span>
                      <span>Bonus: {day.bonus} ETB</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Earnings */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Earnings</h2>
            <button
              type="button"
              onClick={() => setShowAll((current) => !current)}
              className="text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              {showAll ? 'Show Less' : 'View All'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold">Order ID</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold">Time</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold">Distance</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Base</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Tips</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Bonus</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {visibleEarnings.map((earning, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-emerald-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-gray-900">{earning.id}</td>
                    <td className="py-4 px-4 text-gray-600">{earning.time}</td>
                    <td className="py-4 px-4 text-gray-600">{earning.distance}</td>
                    <td className="py-4 px-4 text-right text-gray-900">{earning.base} ETB</td>
                    <td className="py-4 px-4 text-right text-emerald-600">{earning.tip} ETB</td>
                    <td className="py-4 px-4 text-right text-teal-600">
                      {earning.bonus > 0 ? `${earning.bonus} ETB` : '-'}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-gray-900">{earning.total} ETB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Earnings Breakdown */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="text-emerald-100 text-sm mb-2">Base Earnings</div>
            <div className="text-3xl font-bold mb-4">{totals.base} ETB</div>
            <div className="text-emerald-100 text-sm">From {earningsData.total.deliveries} deliveries</div>
          </div>

          <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="text-teal-100 text-sm mb-2">Tips</div>
            <div className="text-3xl font-bold mb-4">{totals.tips} ETB</div>
            <div className="text-teal-100 text-sm">
              Average {earningsData.total.deliveries ? (totals.tips / earningsData.total.deliveries).toFixed(1) : '0'} ETB per order
            </div>
          </div>

          <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="text-cyan-100 text-sm mb-2">Bonuses</div>
            <div className="text-3xl font-bold mb-4">{totals.bonus} ETB</div>
            <div className="text-cyan-100 text-sm">Peak hours & promotions</div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}
