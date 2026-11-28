import React from 'react';
import Container from '@/components/ui/Container';
import { Gift, Star, Zap } from 'lucide-react';

export default function SpecialOffers() {
  const offers = [
    {
      icon: <Gift className="w-8 h-8" />,
      title: 'First Order Discount',
      description: 'Get 20% off your first order',
      highlight: 'USE CODE: BERRY20',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: 'Free Delivery',
      description: 'Free delivery on orders over ETB 500',
      highlight: 'Auto-applied',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Express Delivery',
      description: 'Priority delivery within 25 minutes',
      highlight: 'ETB 50 extra',
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <section className="py-16 bg-white dark:bg-black transition-colors duration-200">
      <Container>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 transition-colors">
            Special Offers for You
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-gray-400 max-w-2xl mx-auto transition-colors">
            Save more with our exclusive deals and promotions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offers.map((offer, index) => (
            <div
              key={index}
              className="relative group overflow-hidden rounded-2xl bg-slate-50 dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 border border-slate-200 dark:border-gray-800 p-6 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${offer.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />

              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${offer.color} text-white mb-4 group-hover:scale-110 transition-transform`}>
                {offer.icon}
              </div>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 transition-colors">
                {offer.title}
              </h3>
              <p className="text-slate-600 dark:text-gray-400 mb-4 transition-colors">
                {offer.description}
              </p>
              <div className="inline-block px-4 py-2 rounded-full bg-emerald-100 dark:bg-gray-800 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                {offer.highlight}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500 dark:text-gray-400">
            *Terms and conditions apply. Limited time offers.
          </p>
        </div>
      </Container>
    </section>
  );
}
