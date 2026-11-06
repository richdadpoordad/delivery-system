import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider }  from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { LoadingProvider } from '@/context/LoadingContext';
import GlobalLoader from '@/components/ui/GlobalLoader';
import CookieCleaner from '@/components/CookieCleaner';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default:  'Berry Delivery – Fast Delivery in Ethiopia',
    template: '%s | Berry Delivery',
  },
  description: 'Order food, groceries, and everyday essentials from hundreds of local vendors in Ethiopia. Real-time tracking, multiple payment options.',
  keywords: ['delivery', 'food delivery', 'Ethiopia', 'Addis Ababa', 'Telebirr', 'fast delivery'],
  authors: [{ name: 'Berry Delivery' }],
  openGraph: {
    type: 'website', locale: 'en_ET',
    url: 'https://berry-delivery.com', siteName: 'Berry Delivery',
    title: 'Berry Delivery – Fast Delivery in Ethiopia',
    description: 'Order from local vendors and get doorstep delivery in under 45 minutes.',
    images: [{ url: '/images/og-banner.jpg', width: 1200, height: 630, alt: 'Berry Delivery' }],
  },
  twitter: {
    card: 'summary_large_image', title: 'Berry Delivery',
    description: 'Fast, reliable delivery across Ethiopia.',
    images: ['/images/og-banner.jpg'],
  },
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <LoadingProvider>
              <CookieCleaner />
              <GlobalLoader />
              {children}
            </LoadingProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
