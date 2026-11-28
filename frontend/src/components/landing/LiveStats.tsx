import React from 'react';
import Container from '@/components/ui/Container';
import { TrendingUp, Clock, MapPin, Shield } from 'lucide-react';

export default function LiveStats() {
  return (
    <section className="py-12 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 dark:from-emerald-950/30 dark:via-slate-950 dark:to-teal-950/30 border-y border-slate-200/80 dark:border-slate-800/80 transition-colors duration-200">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 mb-3 shadow-sm">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white transition-colors">150K+</p>
            <p className="text-sm text-slate-600 dark:text-gray-400">Orders Delivered</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 mb-3 shadow-sm">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white transition-colors">35 min</p>
            <p className="text-sm text-slate-600 dark:text-gray-400">Avg Delivery Time</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/50 mb-3 shadow-sm">
              <MapPin className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white transition-colors">Addis Ababa</p>
            <p className="text-sm text-slate-600 dark:text-gray-400">Coverage Area</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/50 mb-3 shadow-sm">
              <Shield className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white transition-colors">100%</p>
            <p className="text-sm text-slate-600 dark:text-gray-400">Verified Vendors</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
