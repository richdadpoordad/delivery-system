import React from 'react';
import Container from '@/components/ui/Container';
import { Shield, Clock, Award, Users, Star, CheckCircle } from 'lucide-react';

export default function TrustBadges() {
  const badges = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Verified Vendors',
      description: 'All restaurants are verified and licensed',
      color: 'emerald'
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Fast Delivery',
      description: 'Average delivery time of 35 minutes',
      color: 'blue'
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: 'Quality Food',
      description: 'Fresh ingredients and hygienic preparation',
      color: 'purple'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Happy Customers',
      description: '50,000+ satisfied customers',
      color: 'amber'
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: 'Top Rated',
      description: '4.8 average rating from reviews',
      color: 'yellow'
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: 'Secure Payments',
      description: 'Multiple payment options with encryption',
      color: 'rose'
    }
  ];

  const colorClasses = {
    emerald: 'bg-emerald-900/30 text-emerald-400',
    blue: 'bg-blue-900/30 text-blue-400',
    purple: 'bg-purple-900/30 text-purple-400',
    amber: 'bg-amber-900/30 text-amber-400',
    yellow: 'bg-yellow-900/30 text-yellow-400',
    rose: 'bg-rose-900/30 text-rose-400'
  };

  return (
    <section className="py-16 bg-black">
      <Container>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Why Choose Berry Delivery?
          </h2>
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto">
            We're committed to providing the best food delivery experience in Ethiopia
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {badges.map((badge, index) => (
            <div
              key={index}
              className="flex items-start gap-4 p-6 rounded-2xl bg-gray-900 border border-gray-800 hover:shadow-lg transition-all duration-300"
            >
              <div className={`flex-shrink-0 inline-flex items-center justify-center w-14 h-14 rounded-xl ${colorClasses[badge.color as keyof typeof colorClasses]}`}>
                {badge.icon}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">
                  {badge.title}
                </h3>
                <p className="text-sm text-gray-400">
                  {badge.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-8">
          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-10 h-10 rounded-lg bg-emerald-900/50 flex items-center justify-center">
              <span className="text-xl">📱</span>
            </div>
            <span className="text-sm font-medium">Telebirr</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-10 h-10 rounded-lg bg-blue-900/50 flex items-center justify-center">
              <span className="text-xl">🏦</span>
            </div>
            <span className="text-sm font-medium">CBE Birr</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-10 h-10 rounded-lg bg-purple-900/50 flex items-center justify-center">
              <span className="text-xl">💳</span>
            </div>
            <span className="text-sm font-medium">Chapa</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
