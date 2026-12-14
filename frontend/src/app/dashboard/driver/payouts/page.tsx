'use client';

import { useState } from 'react';
import { Wallet, CreditCard, Building, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function DriverPayoutsPage() {
  const [selectedMethod, setSelectedMethod] = useState('bank');

  const paymentMethods = [
    { id: 'bank', name: 'Bank Transfer', icon: Building, account: '**** 1234', verified: true },
    { id: 'mobile', name: 'Mobile Money', icon: Wallet, account: '+251 *** **45', verified: true },
    { id: 'card', name: 'Debit Card', icon: CreditCard, account: '**** 5678', verified: false }
  ];

  const payoutHistory = [
    { id: 'PAY-001', date: '2024-11-01', amount: 2350, status: 'completed', method: 'Bank Transfer' },
    { id: 'PAY-002', date: '2024-10-25', amount: 2180, status: 'completed', method: 'Mobile Money' },
    { id: 'PAY-003', date: '2024-10-18', amount: 2420, status: 'completed', method: 'Bank Transfer' },
    { id: 'PAY-004', date: '2024-10-11', amount: 1980, status: 'processing', method: 'Bank Transfer' },
    { id: 'PAY-005', date: '2024-10-04', amount: 2250, status: 'completed', method: 'Mobile Money' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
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
              <div className="text-5xl font-bold mb-4">2,850 ETB</div>
              <div className="text-emerald-100 text-sm">Last payout: Nov 1, 2024</div>
            </div>
            <button className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all">
              Request Payout
            </button>
          </div>
        </div>

        {/* Payout Schedule */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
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
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Payment Methods</h2>
            <button className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
              + Add Method
            </button>
          </div>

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
        <div className="bg-white rounded-2xl shadow-lg p-6">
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
    </div>
  );
}
