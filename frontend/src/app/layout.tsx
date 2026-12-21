import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SessionProvider } from "@/context/SessionContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LoadingProvider } from "@/context/LoadingContext";
import GlobalLoader from "@/components/ui/GlobalLoader";
import TopProgressBar from "@/components/ui/TopProgressBar";
import "@/lib/clear-session";

// Local font stack keeps builds offline-safe and prevents Amharic/Latin fallback
// mismatch without a network fetch at build time.
const fontStack = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans Ethiopic', sans-serif";

export const metadata = {
  title: "Berry Delivery - Fast Delivery in Ethiopia",
  description: "Order food, groceries, and everyday essentials from hundreds of local vendors in Ethiopia",
};

// Next.js 14 expects viewport settings in their own export, not inside metadata.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
      </head>
      <body style={{ fontFamily: fontStack }}>
        <ThemeProvider>
          <SessionProvider>
            <AuthProvider>
              <LoadingProvider>
                <TopProgressBar />
                <GlobalLoader />
                {children}
              </LoadingProvider>
            </AuthProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
