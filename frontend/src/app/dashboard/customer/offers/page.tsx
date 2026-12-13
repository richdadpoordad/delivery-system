'use client';



import CustomerHeader from '@/components/dashboard/CustomerHeader';import CustomerSidebar from '@/components/dashboard/CustomerSidebar';import { useState } from 'react';
import { Tag, Gift, Percent, Clock, Copy, Check, TrendingUp, Zap } from 'lucide-react';

interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: string;
  minOrder: number;
  maxDiscount?: number;
  validUntil: string;
  usageCount: number;
  usageLimit: number;
  type: 'percentage' | 'fixed' | 'freedelivery' | 'bogo';
  image: string;
  vendorName?: string;
  isActive: boolean;
  category: string;
}

export default function OffersPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'expired'>('active');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const offers: Offer[] = [
    {
      id: '1',
      code: 'BERRY50',
      title: '🎉 50% Off Your First Order',
      description: 'New user special! Get 50% off on your first order from any vendor.',
      discount: '50%',
      minOrder: 100,
      maxDiscount: 200,
      validUntil: '2026-12-31',
      usageCount: 0,
      usageLimit: 1,
      type: 'percentage',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400',
      isActive: true,
      category: 'New User'
    },
    {
      id: '2',
      code: 'FREEDEL',
      title: '🚚 Free Delivery on Orders Above ETB 150',
      description: 'No delivery fee for orders over ETB 150. Valid for all vendors.',
      discount: 'Free Delivery',
      minOrder: 150,
      validUntil: '2026-11-30',
      usageCount: 3,
      usageLimit: 10,
      type: 'freedelivery',
      image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=400',
      isActive: true,
      category: 'Delivery'
    },
    {
      id: '3',
      code: 'PIZZA30',
      title: '🍕 30% Off on Pizza Heaven',
      description: 'Enjoy 30% discount on all pizzas. Valid only at Pizza Heaven.',
      discount: '30%',
      minOrder: 200,
      maxDiscount: 150,
      validUntil: '2026-11-15',
      usageCount: 1,
      usageLimit: 5,
      type: 'percentage',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
      vendorName: 'Pizza Heaven',
      isActive: true,
      category: 'Vendor Exclusive'
    },
    {
      id: '4',
      code: 'BOGO',
      title: '🎁 Buy 1 Get 1 Free on Burgers',
      description: 'Order one burger and get another one free! Valid at Burger Palace.',
      discount: 'BOGO',
      minOrder: 150,
      validUntil: '2026-11-20',
      usageCount: 0,
      usageLimit: 3,
      type: 'bogo',
      image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
      vendorName: 'Burger Palace',
      isActive: true,
      category: 'Special Deal'
    },
    {
      id: '5',
      code: 'FLAT100',
      title: '💰 Flat ETB 100 Off',
      description: 'Get instant ETB 100 discount on orders above ETB 300.',
      discount: 'ETB 100',
      minOrder: 300,
      validUntil: '2026-11-25',
      usageCount: 2,
      usageLimit: 5,
      type: 'fixed',
      image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400',
      isActive: true,
      category: 'Cashback'
    },
    {
      id: '6',
      code: 'WEEKEND20',
      title: '🎊 Weekend Special - 20% Off',
      description: 'Enjoy 20% off on all orders placed during weekends (Sat-Sun).',
      discount: '20%',
      minOrder: 120,
      maxDiscount: 100,
      validUntil: '2026-11-10',
      usageCount: 5,
      usageLimit: 10,
      type: 'percentage',
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
      isActive: true,
      category: 'Weekend'
    },
    {
      id: '7',
      code: 'LUNCH15',
      title: '🍱 Lunch Time Special',
      description: '15% off on orders between 12 PM - 3 PM.',
      discount: '15%',
      minOrder: 80,
      maxDiscount: 75,
      validUntil: '2026-10-31',
      usageCount: 10,
      usageLimit: 10,
      type: 'percentage',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
      isActive: false,
      category: 'Time-based'
    }
  ];

  const categories = ['all', 'New User', 'Delivery', 'Vendor Exclusive', 'Special Deal', 'Cashback', 'Weekend', 'Time-based'];

  const activeOffers = offers.filter(o => o.isActive);
  const expiredOffers = offers.filter(o => !o.isActive);

  const displayOffers = activeTab === 'active' ? activeOffers : expiredOffers;
  const filteredOffers = selectedCategory === 'all' 
    ? displayOffers 
    : displayOffers.filter(o => o.category === selectedCategory);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getOfferIcon = (type: string) => {
    switch (type) {
      case 'percentage': return <Percent className="w-6 h-6" />;
      case 'fixed': return <Tag className="w-6 h-6" />;
      case 'freedelivery': return <Zap className="w-6 h-6" />;
      case 'bogo': return <Gift className="w-6 h-6" />;
      default: return <Tag className="w-6 h-6" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'percentage': return 'from-[#7a1c44] to-[#9d174d]';
      case 'fixed': return 'from-green-600 to-emerald-600';
      case 'freedelivery': return 'from-blue-600 to-cyan-600';
      case 'bogo': return 'from-[#7a1c44] to-[#9d174d]';
      default: return 'from-[#7a1c44] to-[#9d174d]';
    }
  };

  const getDaysRemaining = (validUntil: string) => {
    const now = new Date();
    const expiry = new Date(validUntil);
    const diff = expiry.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#7a1c44] to-[#9d174d] bg-clip-text text-transparent mb-2">
                🎁 Offers & Deals
              </h1>
              <p className="text-gray-600">Save big with exclusive promo codes and deals</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-emerald-600">{activeOffers.length}</div>
              <div className="text-sm text-gray-500">Active Offers</div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Tag className="w-10 h-10" />
              <div className="text-3xl font-bold">{activeOffers.length}</div>
            </div>
            <div className="text-purple-100">Active Offers</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="w-10 h-10" />
              <div className="text-3xl font-bold">
                ETB {activeOffers.reduce((sum, o) => sum + (o.maxDiscount || 0), 0)}
              </div>
            </div>
            <div className="text-green-100">Max Savings Potential</div>
          </div>

          <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-3xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Gift className="w-10 h-10" />
              <div className="text-3xl font-bold">
                {activeOffers.reduce((sum, o) => sum + (o.usageLimit - o.usageCount), 0)}
              </div>
            </div>
            <div className="text-pink-100">Uses Remaining</div>
          </div>
        </div>

        {/* Tabs & Filters */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('active')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'active'
                    ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ✨ Active ({activeOffers.length})
              </button>
              <button
                onClick={() => setActiveTab('expired')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'expired'
                    ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                📅 Expired ({expiredOffers.length})
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-purple-200 scrollbar-track-transparent">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? '🎯 All' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Offers Grid */}
        {filteredOffers.length === 0 ? (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
            <div className="text-6xl mb-4">🎁</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              {activeTab === 'active' ? 'No Active Offers' : 'No Expired Offers'}
            </h3>
            <p className="text-gray-600">Check back soon for new deals!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredOffers.map((offer) => {
              const daysRemaining = getDaysRemaining(offer.validUntil);
              const usesRemaining = offer.usageLimit - offer.usageCount;

              return (
                <div
                  key={offer.id}
                  className={`bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20 hover:shadow-emerald-200/50 transition-all ${
                    !offer.isActive ? 'opacity-60' : ''
                  }`}
                >
                  <div className="relative h-48">
                    <img
                      src={offer.image}
                      alt={offer.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    
                    {/* Discount Badge */}
                    <div className={`absolute top-4 left-4 px-4 py-2 bg-gradient-to-r ${getTypeColor(offer.type)} text-white rounded-xl shadow-lg flex items-center gap-2`}>
                      {getOfferIcon(offer.type)}
                      <span className="font-bold text-lg">{offer.discount}</span>
                    </div>

                    {/* Category Badge */}
                    <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-semibold text-gray-800">
                      {offer.category}
                    </div>

                    {/* Days Remaining */}
                    {offer.isActive && daysRemaining <= 7 && (
                      <div className="absolute bottom-4 right-4 px-3 py-1 bg-red-500 text-white rounded-full text-xs font-semibold animate-pulse">
                        {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} left
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{offer.title}</h3>
                    <p className="text-gray-600 mb-4">{offer.description}</p>

                    {offer.vendorName && (
                      <div className="mb-4 px-3 py-2 bg-purple-50 rounded-xl">
                        <span className="text-sm text-emerald-600 font-semibold">
                          🏪 Valid at {offer.vendorName}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Min Order</div>
                        <div className="font-bold text-gray-800">ETB {offer.minOrder}</div>
                      </div>
                      {offer.maxDiscount && (
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Max Discount</div>
                          <div className="font-bold text-gray-800">ETB {offer.maxDiscount}</div>
                        </div>
                      )}
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Valid Until</div>
                        <div className="font-bold text-gray-800">
                          {new Date(offer.validUntil).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Uses Left</div>
                        <div className="font-bold text-gray-800">{usesRemaining}/{offer.usageLimit}</div>
                      </div>
                    </div>

                    {/* Promo Code */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-dashed border-purple-300 rounded-xl">
                        <div className="text-xs text-emerald-600 mb-1">Promo Code</div>
                        <div className="font-mono font-bold text-xl text-emerald-600">{offer.code}</div>
                      </div>
                      <button
                        onClick={() => copyCode(offer.code)}
                        disabled={!offer.isActive}
                        className={`p-4 rounded-xl font-semibold transition-all ${
                          offer.isActive
                            ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white hover:shadow-lg'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {copiedCode === offer.code ? (
                          <Check className="w-6 h-6" />
                        ) : (
                          <Copy className="w-6 h-6" />
                        )}
                      </button>
                    </div>

                    {!offer.isActive && (
                      <div className="mt-4 px-4 py-2 bg-red-50 border border-red-200 rounded-xl text-center">
                        <span className="text-sm text-red-600 font-semibold">❌ This offer has expired</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
      </div>
    </div>
  );
}
