import React, { useEffect, useState } from "react";
import Container from "@/components/ui/Container";
import { MapPin, Navigation, CheckCircle, LocateFixed, RefreshCw } from "lucide-react";

type GpsState = {
  status: "idle" | "locating" | "ready" | "error";
  lat?: number;
  lng?: number;
  accuracy?: number;
  address?: string;
  updatedAt?: string;
  message?: string;
};

export default function CoverageMap() {
  const [gps, setGps] = useState<GpsState>({ status: "idle" });
  const [watching, setWatching] = useState(false);

  const areas = [
    { name: "Bole", status: "covered", vendors: 320 },
    { name: "Kazanchis", status: "covered", vendors: 280 },
    { name: "Kirkos", status: "covered", vendors: 240 },
    { name: "Arada", status: "covered", vendors: 210 },
    { name: "Lideta", status: "covered", vendors: 190 },
    { name: "Yeka", status: "covered", vendors: 180 },
    { name: "Gulele", status: "covered", vendors: 160 },
    { name: "Kolfe", status: "covered", vendors: 150 },
    { name: "Nefas Silk", status: "covered", vendors: 140 },
    { name: "Bole Bulbula", status: "covered", vendors: 130 },
    { name: "Akaky Kaliti", status: "coming", vendors: 0 },
    { name: "Lemi Kura", status: "coming", vendors: 0 },
  ];

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await res.json();
      return data?.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    } catch {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  };

  const locate = (live = false) => {
    if (!navigator.geolocation) {
      setGps({ status: "error", message: "Geolocation is not supported by this browser." });
      return;
    }
    setGps((s) => ({ ...s, status: "locating", message: live ? "Watching your live location..." : "Getting your location..." }));
    const onSuccess = async (pos: GeolocationPosition) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const accuracy = pos.coords.accuracy;
      const address = await reverseGeocode(lat, lng);
      setGps({
        status: "ready",
        lat, lng, accuracy, address,
        updatedAt: new Date().toLocaleTimeString(),
        message: "Location updated in real time.",
      });
      try {
        localStorage.setItem("delivery_address", address);
        window.dispatchEvent(new CustomEvent("berry:set-address", { detail: address }));
      } catch {}
    };
    const onError = (err: GeolocationPositionError) => {
      const message =
        err.code === err.PERMISSION_DENIED ? "Location permission denied. Allow location access in browser settings." :
        err.code === err.POSITION_UNAVAILABLE ? "Location unavailable. Turn on GPS/location services." :
        err.code === err.TIMEOUT ? "Location request timed out. Please try again." :
        "Could not get your location.";
      setGps({ status: "error", message });
      setWatching(false);
    };
    if (live) {
      const id = navigator.geolocation.watchPosition(onSuccess, onError, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
      setWatching(true);
      return () => navigator.geolocation.clearWatch(id);
    }
    navigator.geolocation.getCurrentPosition(onSuccess, onError, { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 });
  };

  useEffect(() => {
    // Load last known address for a real-time feel across sections
    try {
      const saved = localStorage.getItem("delivery_address");
      if (saved) setGps((s) => ({ ...s, address: saved }));
    } catch {}
  }, []);

  return (
    <section className="py-16 bg-[#6675A5] dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800">
      <Container>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            Our Coverage Areas
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Delivering fresh food across Addis Ababa. Use GPS to confirm your delivery location in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="relative bg-gradient-to-br from-sky-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 rounded-3xl p-8 min-h-[400px] flex items-center justify-center border-2 border-slate-200 dark:border-slate-700">
            <div className="text-center w-full max-w-md">
              <MapPin className="w-16 h-16 text-[#282C4B] mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Addis Ababa</h3>
              <p className="text-slate-600 dark:text-slate-300 mb-4">Live Delivery Tracking</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#282C4B] text-white mb-4">
                <Navigation className="w-4 h-4" />
                <span className="text-sm font-semibold">Real-time GPS</span>
              </div>

              <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button type="button" onClick={() => locate(false)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#282C4B] hover:bg-[#1E213A] text-white text-sm font-semibold">
                  <LocateFixed className="w-4 h-4" />
                  {gps.status === "locating" ? "Locating..." : "Use my location"}
                </button>
                <button type="button" onClick={() => locate(false)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6675A5] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold">
                  <RefreshCw className="w-4 h-4" />
                  Refresh location
                </button>
              </div>

              <div className="mt-5 text-left bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Live GPS status</p>
                <p className="text-sm text-slate-800 dark:text-slate-200">
                  <span className="font-semibold">Status:</span> {gps.status === "ready" ? "Location detected" : gps.status === "locating" ? "Locating..." : gps.status === "error" ? "Needs attention" : "Waiting for GPS"}
                </p>
                {gps.address && <p className="text-sm text-slate-700 dark:text-slate-300 mt-1"><span className="font-semibold">Address:</span> {gps.address}</p>}
                {typeof gps.lat === "number" && typeof gps.lng === "number" && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Coordinates: {gps.lat.toFixed(5)}, {gps.lng.toFixed(5)} {gps.accuracy ? `(±${Math.round(gps.accuracy)}m)` : ""}</p>
                )}
                {gps.updatedAt && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Updated: {gps.updatedAt}</p>}
                {gps.message && <p className={`text-xs mt-2 ${gps.status === "error" ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>{gps.message}</p>}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <CheckCircle className="w-5 h-5 text-[#282C4B]" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                10 Subcities Fully Covered
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {areas.map((area, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    area.status === "covered"
                      ? "bg-[#6675A5] dark:bg-slate-900 border-sky-200 dark:border-slate-700"
                      : "bg-slate-50 dark:bg-slate-900/60 border-slate-300 dark:border-slate-700 border-dashed"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{area.name}</span>
                    {area.status === "covered" ? (
                      <CheckCircle className="w-4 h-4 text-[#282C4B]" />
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">Coming Soon</span>
                    )}
                  </div>
                  {area.status === "covered" && <p className="text-xs text-slate-500 dark:text-slate-400">{area.vendors} Vendors</p>}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-900/40">
              <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                We&apos;re expanding! New areas coming in Q1 2027.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
