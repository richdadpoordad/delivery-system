'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { TrendingUp, Award, Clock, Star, Target, ThumbsUp, Zap, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

export default function DriverPerformancePage() {
  const [metrics, setMetrics] = useState({
    rating: 0,
    acceptance: 0,
    completion: 0,
    onTime: 0,
    customerSatisfaction: 0,
  });
  const [totalDeliveries, setTotalDeliveries] = useState(0);
  const [weeklyStats, setWeeklyStats] = useState<Array<{ day: string; deliveries: number; rating: number; onTime: number }>>([]);
  const [loading, setLoading] = useState(true);

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  useEffect(() => {
    let cancelled = false;
    const cached = readFastCache<{ metrics: typeof metrics; totalDeliveries: number; weeklyStats: typeof weeklyStats }>('berry:driver:performance:v1');
    if (cached) {
      setMetrics(cached.metrics);
      setTotalDeliveries(cached.totalDeliveries);
      setWeeklyStats(cached.weeklyStats);
      setLoading(false);
    }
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
        const orders = (await ordersRes.json().catch(() => ({}))).data || [];
        const delivered = orders.filter((o: any) => o.status === 'DELIVERED');
        const onTimeList = delivered.filter((o: any) =>
          o.deliveredAt && o.estimatedDelivery && new Date(o.deliveredAt) <= new Date(o.estimatedDelivery),
        );
        const total = orders.length || 1;
        const rating = Number(stats.rating || 0);
        const nextMetrics = {
          rating,
          acceptance: Math.round(((stats.totalDeliveries || delivered.length) / total) * 100),
          completion: Math.round((delivered.length / total) * 100),
          onTime: delivered.length ? Math.round((onTimeList.length / delivered.length) * 100) : 0,
          customerSatisfaction: rating,
        };
        const nextTotal = Number(stats.totalDeliveries || delivered.length);
        const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const nextWeekly = names.map((day) => {
          const list = orders.filter((o: any) => new Date(o.placedAt || o.deliveredAt).getDay() === names.indexOf(day));
          return { day, deliveries: list.length, rating, onTime: 100 };
        });
        setMetrics(nextMetrics);
        setTotalDeliveries(nextTotal);
        setWeeklyStats(nextWeekly);
        writeFastCache('berry:driver:performance:v1', {
          metrics: nextMetrics,
          totalDeliveries: nextTotal,
          weeklyStats: nextWeekly,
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

  const achievementDefs = [
    { id: 1, title: 'First Delivery', desc: 'Complete your first delivery', icon: Zap, target: 1 },
    { id: 2, title: '25 Deliveries', desc: 'Complete 25 deliveries', icon: Star, target: 25 },
    { id: 3, title: '100 Deliveries', desc: 'Complete 100 deliveries', icon: Award, target: 100 },
    { id: 4, title: '500 Deliveries', desc: 'Complete 500 deliveries', icon: Trophy, target: 500 },
    { id: 5, title: '1,000 Deliveries', desc: 'Complete 1,000 deliveries', icon: Target, target: 1000 },
    { id: 6, title: '5,000 Deliveries', desc: 'Complete 5,000 deliveries', icon: ThumbsUp, target: 5000 },
  ];
  const achievements = achievementDefs.map((a) => ({ ...a, earned: totalDeliveries >= a.target }));

  return (
    <DriverShell breadcrumb="Performance">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Performance Dashboard</h1>
          <p className="text-gray-600">Track your metrics and achievements</p>
        </div>

        {/* Performance Score */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-emerald-100 text-sm mb-2">Overall Performance Score</div>
              <div className="text-6xl font-bold mb-2">{metrics.completion}/100</div>
              <div className="text-emerald-100">
                {loading ? 'Loading live performance…' : `${totalDeliveries} completed deliveries`}
              </div>
            </div>
            <div className="bg-white/20 rounded-full p-6">
              <Trophy className="w-16 h-16" />
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-100 rounded-lg p-3">
                <Star className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{metrics.rating}</div>
            <div className="text-gray-600 text-sm">Average Rating</div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full"style={{ width: `${(metrics.rating / 5) * 100}%` }}></div>
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-teal-100 rounded-lg p-3">
                <ThumbsUp className="w-6 h-6 text-teal-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{metrics.acceptance}%</div>
            <div className="text-gray-600 text-sm">Acceptance Rate</div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-teal-500 h-2 rounded-full"style={{ width: `${metrics.acceptance}%` }}></div>
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-cyan-100 rounded-lg p-3">
                <Target className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{metrics.completion}%</div>
            <div className="text-gray-600 text-sm">Completion Rate</div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-cyan-500 h-2 rounded-full"style={{ width: `${metrics.completion}%` }}></div>
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{metrics.onTime}%</div>
            <div className="text-gray-600 text-sm">On-Time Delivery</div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-500 h-2 rounded-full"style={{ width: `${metrics.onTime}%` }}></div>
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 rounded-lg p-3">
                <Award className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{metrics.customerSatisfaction}</div>
            <div className="text-gray-600 text-sm">Customer Satisfaction</div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-amber-500 h-2 rounded-full"style={{ width: `${(metrics.customerSatisfaction / 5) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {/* Weekly Performance Chart */}
        <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Weekly Performance</h2>
          <div className="space-y-4">
            {weeklyStats.map((day, index) => {
              const maxDeliveries = Math.max(...weeklyStats.map(d => d.deliveries));
              const percentage = (day.deliveries / maxDeliveries) * 100;

              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900 w-16">{day.day}</span>
                    <span className="text-gray-600 text-sm w-32">{day.deliveries} deliveries</span>
                    <div className="flex-1 mx-4">
                      <div className="bg-gray-100 rounded-full h-10 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-sm font-bold text-emerald-600">{day.rating}</div>
                        <div className="text-xs text-gray-600">Rating</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-teal-600">{day.onTime}%</div>
                        <div className="text-xs text-gray-600">On-Time</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Achievements</h2>
            <span className="text-emerald-600 font-semibold">
              {achievements.filter((a) => a.earned).length} of {achievements.length} earned
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {achievements.map((achievement) => {
              const Icon = achievement.icon;
              return (
                <div
                  key={achievement.id}
                  className={`rounded-xl p-6 transition-all ${
                    achievement.earned
                      ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-300'
                      : 'bg-gray-50 border-2 border-gray-200 opacity-60'
                  }`}
                >
                  <div className={`rounded-full p-4 inline-block mb-4 ${
                    achievement.earned ? 'bg-emerald-600' : 'bg-gray-400'
                  }`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="font-bold text-gray-900 mb-2">{achievement.title}</div>
                  <div className="text-sm text-gray-600">{achievement.desc}</div>
                  {achievement.earned && (
                    <div className="mt-3 text-emerald-600 font-semibold text-sm"> Earned</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance Tips */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-l-4 border-blue-500 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <TrendingUp className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <div className="font-bold text-blue-900 mb-2">Tips to Improve Your Score</div>
              <ul className="text-blue-800 text-sm space-y-1">
                <li>• Accept more orders during peak hours to increase earnings and ratings</li>
                <li>• Communicate proactively with customers about delivery status</li>
                <li>• Plan optimal routes to reduce delivery times</li>
                <li>• Maintain a 95%+ acceptance rate for bonus eligibility</li>
                <li>• Complete deliveries within estimated time for higher ratings</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}
