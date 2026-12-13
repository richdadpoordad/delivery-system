'use client';



import CustomerHeader from '@/components/dashboard/CustomerHeader';import CustomerSidebar from '@/components/dashboard/CustomerSidebar';import { useState } from 'react';
import { CreditCard, Plus, Trash2, Check, Star, Shield, Wallet, Smartphone } from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'mobile' | 'wallet';
  provider: string;
  last4?: string;
  cardholderName?: string;
  expiryMonth?: string;
  expiryYear?: string;
  phoneNumber?: string;
  isDefault: boolean;
  addedDate: string;
}

export default function PaymentsPage() {
  const [showAddCard, setShowAddCard] = useState(false);
  const [showAddMobile, setShowAddMobile] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      provider: 'Visa',
      last4: '4242',
      cardholderName: 'Abebe Kebede',
      expiryMonth: '12',
      expiryYear: '2027',
      isDefault: true,
      addedDate: '2026-09-15'
    },
    {
      id: '2',
      type: 'card',
      provider: 'Mastercard',
      last4: '8888',
      cardholderName: 'Abebe Kebede',
      expiryMonth: '06',
      expiryYear: '2028',
      isDefault: false,
      addedDate: '2026-10-20'
    },
    {
      id: '3',
      type: 'mobile',
      provider: 'Telebirr',
      phoneNumber: '+251 911 234 567',
      isDefault: false,
      addedDate: '2026-10-01'
    },
    {
      id: '4',
      type: 'mobile',
      provider: 'M-Pesa',
      phoneNumber: '+251 922 345 678',
      isDefault: false,
      addedDate: '2026-09-25'
    }
  ]);

  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    isDefault: false
  });

  const [mobileForm, setMobileForm] = useState({
    provider: 'Telebirr',
    phoneNumber: '',
    isDefault: false
  });

  const handleAddCard = () => {
    if (!cardForm.cardNumber || !cardForm.cardholderName || !cardForm.expiryMonth || !cardForm.expiryYear || !cardForm.cvv) {
      alert('Please fill all card details');
      return;
    }

    const last4 = cardForm.cardNumber.slice(-4);
    const provider = cardForm.cardNumber.startsWith('4') ? 'Visa' : 'Mastercard';

    const newCard: PaymentMethod = {
      id: Date.now().toString(),
      type: 'card',
      provider,
      last4,
      cardholderName: cardForm.cardholderName,
      expiryMonth: cardForm.expiryMonth,
      expiryYear: cardForm.expiryYear,
      isDefault: cardForm.isDefault,
      addedDate: new Date().toISOString().split('T')[0]
    };

    if (cardForm.isDefault) {
      setPaymentMethods(paymentMethods.map(pm => ({ ...pm, isDefault: false })));
    }

    setPaymentMethods([...paymentMethods, newCard]);
    setCardForm({
      cardNumber: '',
      cardholderName: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      isDefault: false
    });
    setShowAddCard(false);
  };

  const handleAddMobile = () => {
    if (!mobileForm.phoneNumber) {
      alert('Please enter phone number');
      return;
    }

    const newMobile: PaymentMethod = {
      id: Date.now().toString(),
      type: 'mobile',
      provider: mobileForm.provider,
      phoneNumber: mobileForm.phoneNumber,
      isDefault: mobileForm.isDefault,
      addedDate: new Date().toISOString().split('T')[0]
    };

    if (mobileForm.isDefault) {
      setPaymentMethods(paymentMethods.map(pm => ({ ...pm, isDefault: false })));
    }

    setPaymentMethods([...paymentMethods, newMobile]);
    setMobileForm({
      provider: 'Telebirr',
      phoneNumber: '',
      isDefault: false
    });
    setShowAddMobile(false);
  };

  const deletePaymentMethod = (id: string) => {
    const method = paymentMethods.find(pm => pm.id === id);
    if (method?.isDefault && paymentMethods.length > 1) {
      alert('Cannot delete default payment method. Set another method as default first.');
      return;
    }
    if (confirm('Are you sure you want to remove this payment method?')) {
      setPaymentMethods(paymentMethods.filter(pm => pm.id !== id));
    }
  };

  const setAsDefault = (id: string) => {
    setPaymentMethods(paymentMethods.map(pm => ({
      ...pm,
      isDefault: pm.id === id
    })));
  };

  const getProviderLogo = (provider: string) => {
    const logos: any = {
      'Visa': '💳',
      'Mastercard': '💳',
      'Telebirr': '📱',
      'M-Pesa': '💰',
      'CBE Birr': '🏦'
    };
    return logos[provider] || '💳';
  };

  const getProviderColor = (provider: string) => {
    const colors: any = {
      'Visa': 'from-blue-600 to-blue-700',
      'Mastercard': 'from-red-600 to-orange-600',
      'Telebirr': 'from-orange-600 to-yellow-600',
      'M-Pesa': 'from-green-600 to-emerald-600',
      'CBE Birr': 'from-[#7a1c44] to-[#9d174d]'
    };
    return colors[provider] || 'from-gray-600 to-gray-700';
  };

  const cards = paymentMethods.filter(pm => pm.type === 'card');
  const mobilePayments = paymentMethods.filter(pm => pm.type === 'mobile');

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                💳 Payment Methods
              </h1>
              <p className="text-gray-600">Manage your cards and mobile payment options</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-600">{paymentMethods.length}</div>
              <div className="text-sm text-gray-500">Payment Methods</div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-3xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-500 rounded-xl text-white">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-green-900 mb-1">🔒 Your payments are secure</h3>
              <p className="text-sm text-green-700">
                All payment information is encrypted and stored securely. We never share your financial data with vendors.
              </p>
            </div>
          </div>
        </div>

        {/* Add Payment Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowAddCard(!showAddCard)}
            className="flex items-center justify-center gap-3 p-6 bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 hover:shadow-green-200/50 transition-all group"
          >
            <div className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl text-white group-hover:scale-110 transition-transform">
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className="font-bold text-gray-800">Add Credit/Debit Card</div>
              <div className="text-sm text-gray-600">Visa, Mastercard, Amex</div>
            </div>
          </button>

          <button
            onClick={() => setShowAddMobile(!showAddMobile)}
            className="flex items-center justify-center gap-3 p-6 bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 hover:shadow-green-200/50 transition-all group"
          >
            <div className="p-3 bg-gradient-to-r from-orange-600 to-yellow-600 rounded-xl text-white group-hover:scale-110 transition-transform">
              <Smartphone className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className="font-bold text-gray-800">Add Mobile Payment</div>
              <div className="text-sm text-gray-600">Telebirr, M-Pesa, CBE Birr</div>
            </div>
          </button>
        </div>

        {/* Add Card Form */}
        {showAddCard && (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">💳 Add Credit/Debit Card</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Card Number *</label>
                <input
                  type="text"
                  value={cardForm.cardNumber}
                  onChange={(e) => setCardForm({ ...cardForm, cardNumber: e.target.value.replace(/\s/g, '') })}
                  placeholder="1234 5678 9012 3456"
                  maxLength={16}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Cardholder Name *</label>
                <input
                  type="text"
                  value={cardForm.cardholderName}
                  onChange={(e) => setCardForm({ ...cardForm, cardholderName: e.target.value })}
                  placeholder="Name on card"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Month *</label>
                  <input
                    type="text"
                    value={cardForm.expiryMonth}
                    onChange={(e) => setCardForm({ ...cardForm, expiryMonth: e.target.value })}
                    placeholder="MM"
                    maxLength={2}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Year *</label>
                  <input
                    type="text"
                    value={cardForm.expiryYear}
                    onChange={(e) => setCardForm({ ...cardForm, expiryYear: e.target.value })}
                    placeholder="YYYY"
                    maxLength={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">CVV *</label>
                  <input
                    type="password"
                    value={cardForm.cvv}
                    onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                    placeholder="123"
                    maxLength={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                <input
                  type="checkbox"
                  id="defaultCard"
                  checked={cardForm.isDefault}
                  onChange={(e) => setCardForm({ ...cardForm, isDefault: e.target.checked })}
                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                />
                <label htmlFor="defaultCard" className="text-sm font-semibold text-gray-700">
                  Set as default payment method
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAddCard}
                  className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  💳 Add Card
                </button>
                <button
                  onClick={() => setShowAddCard(false)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Mobile Payment Form */}
        {showAddMobile && (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">📱 Add Mobile Payment</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Provider *</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Telebirr', 'M-Pesa', 'CBE Birr'].map((provider) => (
                    <button
                      key={provider}
                      onClick={() => setMobileForm({ ...mobileForm, provider })}
                      className={`py-3 rounded-xl font-semibold transition-all ${
                        mobileForm.provider === provider
                          ? `bg-gradient-to-r ${getProviderColor(provider)} text-white shadow-lg`
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {getProviderLogo(provider)} {provider}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  value={mobileForm.phoneNumber}
                  onChange={(e) => setMobileForm({ ...mobileForm, phoneNumber: e.target.value })}
                  placeholder="+251 911 234 567"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                <input
                  type="checkbox"
                  id="defaultMobile"
                  checked={mobileForm.isDefault}
                  onChange={(e) => setMobileForm({ ...mobileForm, isDefault: e.target.checked })}
                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                />
                <label htmlFor="defaultMobile" className="text-sm font-semibold text-gray-700">
                  Set as default payment method
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAddMobile}
                  className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  📱 Add Mobile Payment
                </button>
                <button
                  onClick={() => setShowAddMobile(false)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Credit/Debit Cards */}
        {cards.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">💳 Credit & Debit Cards</h2>
            {cards.map((card) => (
              <div
                key={card.id}
                className={`bg-gradient-to-r ${getProviderColor(card.provider)} rounded-3xl shadow-2xl p-6 text-white relative overflow-hidden`}
              >
                {card.isDefault && (
                  <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold">
                    <Star className="w-3 h-3 fill-white" />
                    Default
                  </div>
                )}

                <div className="flex items-start justify-between mb-6">
                  <div className="text-4xl">{getProviderLogo(card.provider)}</div>
                  <div className="text-right">
                    <div className="text-xl font-bold">{card.provider}</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-2xl font-mono tracking-wider mb-3">
                    •••• •••• •••• {card.last4}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs opacity-80 mb-1">Cardholder</div>
                      <div className="font-semibold">{card.cardholderName}</div>
                    </div>
                    <div>
                      <div className="text-xs opacity-80 mb-1">Expires</div>
                      <div className="font-semibold">{card.expiryMonth}/{card.expiryYear}</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {!card.isDefault && (
                    <button
                      onClick={() => setAsDefault(card.id)}
                      className="flex-1 py-2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-xl font-semibold transition-all"
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={() => deletePaymentMethod(card.id)}
                    className="px-4 py-2 bg-white/20 backdrop-blur-sm hover:bg-red-500 rounded-xl transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mobile Payments */}
        {mobilePayments.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">📱 Mobile Payments</h2>
            {mobilePayments.map((mobile) => (
              <div
                key={mobile.id}
                className={`bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border-2 transition-all ${
                  mobile.isDefault ? 'border-green-500' : 'border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 bg-gradient-to-r ${getProviderColor(mobile.provider)} rounded-2xl text-white text-2xl`}>
                      {getProviderLogo(mobile.provider)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-bold text-gray-800">{mobile.provider}</h3>
                        {mobile.isDefault && (
                          <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-semibold">
                            <Star className="w-3 h-3 fill-green-600" />
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 font-mono">{mobile.phoneNumber}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {!mobile.isDefault && (
                      <button
                        onClick={() => setAsDefault(mobile.id)}
                        className="px-4 py-2 bg-green-100 text-green-600 rounded-xl font-semibold hover:bg-green-200 transition-all"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => deletePaymentMethod(mobile.id)}
                      className="p-3 hover:bg-red-100 text-red-600 rounded-xl transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {paymentMethods.length === 0 && (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
            <div className="text-6xl mb-4">💳</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No Payment Methods</h3>
            <p className="text-gray-600">Add a payment method to start ordering</p>
          </div>
        )}
      </div>
    </main>
      </div>
    </div>
  );
}
