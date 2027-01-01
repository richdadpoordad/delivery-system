'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { useEffect, useState } from 'react';
import { Wallet, CreditCard, Building, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface PaymentMethod {
  id: string;
  name: string;
  icon: typeof Building;
  account: string;
  verified: boolean;
}

interface PayoutRecord {
  id: string;
  date: string;
  amount: number;
  status: string;
  method: string;
}

const PAYOUT_METHODS: PaymentMethod[] = [
  { id: 'TELEBIRR', name: 'Telebirr', icon: Wallet, account: 'Mobile money', verified: true },
  { id: 'CBE_BIRR', name: 'CBE Birr', icon: Building, account: 'Bank transfer', verified: true },
  { id: 'CHAPA', name: 'Chapa', icon: CreditCard, account: 'Card / mobile money', verified: true },
];

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const token = localStorage.getItem('access_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } catch {}
  return headers;
}

export default function DriverPayoutsPage() {
  const [selectedMethod, setSelectedMethod] = useState('TELEBIRR');
  const [balance, setBalance] = useState(0);
  const [paymentMethods] = useState<PaymentMethod[]>(PAYOUT_METHODS);
  const [payoutHistory, setPayoutHistory] = useState<PayoutRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequest, setShowRequest] = useState(false);
  const [showAddMethod, setShowAddMethod] = useState(false);
  const [amount, setAmount] = useState('');
  const [newMethod, setNewMethod] = useState({ name: 'Bank Transfer', account: '' });
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    try {
      const [statsRes, payoutsRes] = await Promise.all([
        apiFetch('/api/driver/stats', { headers: authHeaders(), credentials: 'include' }),
        apiFetch('/api/driver/payouts', { headers: authHeaders(), credentials: 'include' }),
      ]);
      const statsData = await statsRes.json().catch(() => ({}));
      const payoutsData = await payoutsRes.json().catch(() => ({}));
      const totalEarnings = Number(statsData.data?.totalEarnings || 0);
      const payouts = (payoutsData.data || []).map((p: any) => ({
        id: String(p.id),
        date: new Date(p.requestedAt).toISOString().slice(0, 10),
        amount: Number(p.amount),
        status: String(p.status).toLowerCase(),
        method: String(p.method).replace(/_/g, ' '),
      }));
      const paid = payouts
        .filter((p: PayoutRecord) => ['completed', 'paid'].includes(p.status))
        .reduce((sum: number, p: PayoutRecord) => sum + p.amount, 0);
      setBalance(Math.max(0, totalEarnings - paid));
      setPayoutHistory(payouts);
    } catch {
      setFeedback('Failed to load payout data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const t = setInterval(loadData, 20000);
    return () => clearInterval(t);
  }, []);

  const requestPayout = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 500) {
      setFeedback('Minimum payout is 500 ETB.');
      return;
    }
    if (value > balance) {
      setFeedback('Amount exceeds your available balance.');
      return;
    }
    try {
      const res = await apiFetch('/api/driver/payouts', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify({ amount: value, method: selectedMethod }),
      });
      if (!res.ok) throw new Error('Payout request failed');
      setAmount('');
      setShowRequest(false);
      setFeedback(`Payout request for ${value} ETB submitted.`);
      await loadData();
    } catch (e: any) {
      setFeedback(e.message || 'Payout request failed');
    }
  };

  const addPaymentMethod = (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback('Payout methods are configured by the platform. Contact support to change your payout account.');
    setShowAddMethod(false);
    setNewMethod({ name: 'Bank Transfer', account: '' });
  };

  return (
    <DriverShell breadcrumb="Payouts & Cash">
      <div className="max-w-7xl mx-auto space-y-6">
        {feedback && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-700">
            {feedback}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payouts</h1>
          <p className="text-gray-600">Manage withdrawals and payment methods</p>
        </div>

        {/* Available Balance */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-emerald-100 text-sm mb-2">Available Balance</div>
              <div className="text-5xl font-bold mb-4">{balance.toLocaleString()} ETB</div>
              <div className="text-emerald-100 text-sm">
                Last payout: {payoutHistory[0] ? new Date(payoutHistory[0].date).toLocaleDateString() : 'None yet'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRequest((current) => !current)}
              className="bg-[#6675A5] text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all"
            >
              {showRequest ? 'Cancel Request' : 'Request Payout'}
            </button>
          </div>

          {showRequest && (
            <form onSubmit={requestPayout} className="mt-6 rounded-xl bg-white/15 p-5 flex flex-col sm:flex-row gap-3">
              <input
                type="number"
                min="500"
                max={balance}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="Amount in ETB (minimum 500)"
                className="flex-1 px-4 py-3 rounded-xl text-slate-900 font-semibold"
                required
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#6675A5] text-emerald-700 rounded-xl font-bold hover:shadow-lg"
              >
                Submit Request
              </button>
            </form>
          )}
        </div>

        {/* Payout Schedule */}
        <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Payout Schedule</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-emerald-600 rounded-full p-2">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div className="font-bold text-gray-900">Weekly Payouts</div>
              </div>
              <div className="text-sm text-gray-600 mb-2">Next payout on:</div>
              <div className="text-xl font-bold text-emerald-600">Friday, Nov 8</div>
            </div>

            <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-teal-600 rounded-full p-2">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div className="font-bold text-gray-900">Minimum Payout</div>
              </div>
              <div className="text-sm text-gray-600 mb-2">Required balance:</div>
              <div className="text-xl font-bold text-teal-600">500 ETB</div>
            </div>

            <div className="bg-gradient-to-br from-cyan-50 to-emerald-50 rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-cyan-600 rounded-full p-2">
                  <Building className="w-5 h-5 text-white" />
                </div>
                <div className="font-bold text-gray-900">Processing Time</div>
              </div>
              <div className="text-sm text-gray-600 mb-2">Typical duration:</div>
              <div className="text-xl font-bold text-cyan-600">1-3 Business Days</div>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Payment Methods</h2>
            <button
              type="button"
              onClick={() => setShowAddMethod((current) => !current)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              {showAddMethod ? 'Cancel' : '+ Add Method'}
            </button>
          </div>

          {showAddMethod && (
            <form onSubmit={addPaymentMethod} className="mb-6 grid sm:grid-cols-3 gap-3">
              <select
                value={newMethod.name}
                onChange={(event) => setNewMethod({ ...newMethod, name: event.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-xl"
              >
                <option>Bank Transfer</option>
                <option>Mobile Money</option>
                <option>Debit Card</option>
              </select>
              <input
                value={newMethod.account}
                onChange={(event) => setNewMethod({ ...newMethod, account: event.target.value })}
                placeholder="Account or phone number"
                className="px-4 py-3 border border-gray-300 rounded-xl"
                required
              />
              <button
                type="submit"
                className="px-4 py-3 bg-emerald-600 text-white rounded-xl font-semibold"
              >
                Save Method
              </button>
            </form>
          )}

          <div className="grid md:grid-cols-3 gap-6">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <div
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                    selectedMethod === method.id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`rounded-lg p-3 ${
                      selectedMethod === method.id ? 'bg-emerald-600' : 'bg-gray-100'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        selectedMethod === method.id ? 'text-white' : 'text-gray-600'
                      }`} />
                    </div>
                    {method.verified ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-amber-500" />
                    )}
                  </div>
                  <div className="font-bold text-gray-900 mb-1">{method.name}</div>
                  <div className="text-gray-600 text-sm mb-3">{method.account}</div>
                  <div className={`text-xs font-semibold ${
                    method.verified ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {method.verified ? 'Verified' : 'Verification Required'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payout History */}
        <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Payout History</h2>

          <div className="space-y-4">
            {payoutHistory.map((payout) => (
              <div key={payout.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl hover:shadow-md transition-all">
                <div className="flex items-center space-x-4">
                  <div className="bg-emerald-600 rounded-full p-3">
                    <Wallet className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{payout.id}</div>
                    <div className="text-sm text-gray-600">{payout.method}</div>
                    <div className="text-xs text-gray-500">{payout.date}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900 mb-1">{payout.amount} ETB</div>
                  <div className="flex items-center space-x-2">
                    {payout.status === 'completed' ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    ) : payout.status === 'processing' ? (
                      <Clock className="w-4 h-4 text-amber-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                    <span className={`text-sm font-semibold ${
                      payout.status === 'completed' ? 'text-emerald-600' :
                      payout.status === 'processing' ? 'text-amber-600' :
                      'text-red-600'
                    }`}>
                      {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Important Notes */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <div className="font-bold text-blue-900 mb-2">Important Information</div>
              <ul className="text-blue-800 text-sm space-y-1">
                <li>• Payouts are processed every Friday for balances above 500 ETB</li>
                <li>• Bank transfers take 1-3 business days to arrive</li>
                <li>• Mobile money transfers are typically instant</li>
                <li>• Verify your payment method to avoid payout delays</li>
                <li>• Contact support if a payout is delayed beyond 3 business days</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}
