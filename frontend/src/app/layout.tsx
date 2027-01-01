import "./globals.css";
import Providers from "@/components/providers/Providers";
import "@/lib/clear-session";
import nextDynamic from "next/dynamic";

const AIAssistant = nextDynamic(() => import("@/components/dashboard/AIAssistant"), {
  ssr: false,
  loading: () => null,
});

// Local font stack keeps builds offline-safe and prevents Amharic/Latin fallback
// mismatch without a network fetch at build time.
const fontStack = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const metadata = {
  title: "Smart Delivery System - Fast Delivery in Ethiopia",
  description: "Order food, groceries, and everyday essentials from hundreds of local vendors in Ethiopia",
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Smart Delivery System',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
};

// Next.js 14 expects viewport settings (including themeColor) in their own export.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#282C4B',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* DNS Prefetch for external resources */}
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://pixabay.com" />
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'} />
        
        {/* PWA Meta Tags */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Smart Delivery System" />
        
        {/* Theme Detection Script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
        
        {/* Service Worker Registration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  var isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
                  if (isLocalhost) {
                    navigator.serviceWorker.getRegistrations().then(function(regs) {
                      regs.forEach(function(r) {
                        r.update().catch(function() {}).finally(function() {
                          r.unregister();
                        });
                      });
                    });
                    if (window.caches) {
                      caches.keys().then(function(names) {
                        names.forEach(function(n) { caches.delete(n); });
                      });
                    }
                    return;
                  }
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('SW registered:', registration.scope);
                    },
                    function(err) {
                      console.log('SW registration failed:', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </head>
      <body style={{ fontFamily: fontStack }}>
        <Providers>
          {children}
          <AIAssistant />
        </Providers>
      </body>
    </html>
  );
}
