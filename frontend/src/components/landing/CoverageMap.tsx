import React from 'react';
import Container from '@/components/ui/Container';
import { MapPin, Navigation, CheckCircle } from 'lucide-react';

export default function CoverageMap() {
  const areas = [
    { name: 'Bole', status: 'covered', vendors: 320 },
    { name: 'Kazanchis', status: 'covered', vendors: 280 },
    { name: 'Kirkos', status: 'covered', vendors: 240 },
    { name: 'Arada', status: 'covered', vendors: 210 },
    { name: 'Lideta', status: 'covered', vendors: 190 },
    { name: 'Yeka', status: 'covered', vendors: 180 },
    { name: 'Gulele', status: 'covered', vendors: 160 },
    { name: 'Kolfe', status: 'covered', vendors: 150 },
    { name: 'Nefas Silk', status: 'covered', vendors: 140 },
    { name: 'Bole Bulbula', status: 'covered', vendors: 130 },
    { name: 'Akaky Kaliti', status: 'coming', vendors: 0 },
    { name: 'Lemi Kura', status: 'coming', vendors: 0 },
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-gray-900 to-emerald-950/20">
      <Container>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Our Coverage Areas
          </h2>
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto">
            Delivering fresh food across Addis Ababa. Expanding to more locations soon.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Map Placeholder */}
          <div className="relative bg-gradient-to-br from-emerald-900/30 to-teal-900/30 rounded-3xl p-8 min-h-[400px] flex items-center justify-center border-2 border-emerald-800">
            <div className="text-center">
              <MapPin className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">
                Addis Ababa
              </h3>
              <p className="text-gray-400 mb-4">
                Live Delivery Tracking
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white">
                <Navigation className="w-4 h-4" />
                <span className="text-sm font-semibold">Real-time GPS</span>
              </div>
            </div>
          </div>

          {/* Areas List */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <span className="text-sm font-semibold text-gray-300">
                10 Subcities Fully Covered
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {areas.map((area, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    area.status === 'covered'
                      ? 'bg-gray-900 border-emerald-800'
                      : 'bg-gray-800/50 border-gray-800 border-dashed'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white">
                      {area.name}
                    </span>
                    {area.status === 'covered' ? (
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full bg-amber-900/30 text-amber-300">
                        Coming Soon
                      </span>
                    )}
                  </div>
                  {area.status === 'covered' && (
                    <p className="text-xs text-gray-400">
                      {area.vendors} Vendors
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-emerald-900/20 rounded-xl border border-emerald-800">
              <p className="text-sm text-emerald-300 font-medium">
                🚀 We're expanding! New areas coming in Q1 2027.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
