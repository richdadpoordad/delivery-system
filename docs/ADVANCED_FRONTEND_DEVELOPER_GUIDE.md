# 🚀 Advanced Frontend Developer Mastery Guide

> **The Ultimate Guide to Becoming an Elite Frontend Developer in 2026**
> Master modern React, performance optimization, design patterns, and cutting-edge frontend architecture

---

## 📋 Table of Contents

1. [Advanced React Patterns](#advanced-react-patterns)
2. [Next.js 14+ Deep Dive](#nextjs-14-deep-dive)
3. [TypeScript Advanced Patterns](#typescript-advanced-patterns)
4. [State Management Architecture](#state-management-architecture)
5. [Performance Optimization Mastery](#performance-optimization-mastery)
6. [Modern CSS Architecture](#modern-css-architecture)
7. [Animation & Interaction Design](#animation--interaction-design)
8. [Build Tools & Module Bundlers](#build-tools--module-bundlers)
9. [Testing Strategies](#testing-strategies)
10. [Accessibility (a11y) Mastery](#accessibility-a11y-mastery)
11. [SEO & Core Web Vitals](#seo--core-web-vitals)
12. [Security Best Practices](#security-best-practices)
13. [Design Systems & Component Libraries](#design-systems--component-libraries)
14. [Advanced Browser APIs](#advanced-browser-apis)
15. [Frontend Architecture Patterns](#frontend-architecture-patterns)
16. [Micro-Frontends](#micro-frontends)
17. [Progressive Web Apps (PWA)](#progressive-web-apps-pwa)
18. [WebAssembly & Performance](#webassembly--performance)
19. [GraphQL Client Architecture](#graphql-client-architecture)
20. [Advanced Deployment Strategies](#advanced-deployment-strategies)

---

## 🎨 Advanced React Patterns

### 1. Compound Components Pattern

```tsx
// Flexible, composable component API
interface TabsContextValue {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabs() {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error('useTabs must be used within Tabs');
  return context;
}

interface TabsProps {
  defaultTab?: string;
  children: React.ReactNode;
}

function Tabs({ defaultTab = '', children }: TabsProps) {
  const [activeTab, setActiveTab] = React.useState(defaultTab);

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

function TabList({ children }: { children: React.ReactNode }) {
  return <div className="tab-list" role="tablist">{children}</div>;
}

interface TabProps {
  value: string;
  children: React.ReactNode;
}

function Tab({ value, children }: TabProps) {
  const { activeTab, setActiveTab } = useTabs();
  const isActive = activeTab === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => setActiveTab(value)}
      className={isActive ? 'tab active' : 'tab'}
    >
      {children}
    </button>
  );
}

function TabPanels({ children }: { children: React.ReactNode }) {
  return <div className="tab-panels">{children}</div>;
}

function TabPanel({ value, children }: TabProps) {
  const { activeTab } = useTabs();
  if (activeTab !== value) return null;

  return (
    <div role="tabpanel" className="tab-panel">
      {children}
    </div>
  );
}

// Attach sub-components
Tabs.List = TabList;
Tabs.Tab = Tab;
Tabs.Panels = TabPanels;
Tabs.Panel = TabPanel;

// Usage - incredibly flexible!
function App() {
  return (
    <Tabs defaultTab="profile">
      <Tabs.List>
        <Tabs.Tab value="profile">Profile</Tabs.Tab>
        <Tabs.Tab value="settings">Settings</Tabs.Tab>
        <Tabs.Tab value="billing">Billing</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panels>
        <Tabs.Panel value="profile">
          <ProfileContent />
        </Tabs.Panel>
        <Tabs.Panel value="settings">
          <SettingsContent />
        </Tabs.Panel>
        <Tabs.Panel value="billing">
          <BillingContent />
        </Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  );
}
```

### 2. Render Props Pattern (Advanced)

```tsx
interface MousePosition {
  x: number;
  y: number;
}

interface MouseTrackerProps {
  children: (mouse: MousePosition) => React.ReactNode;
}

function MouseTracker({ children }: MouseTrackerProps) {
  const [position, setPosition] = React.useState<MousePosition>({ x: 0, y: 0 });

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return <>{children(position)}</>;
}

// Usage with render prop
function App() {
  return (
    <MouseTracker>
      {({ x, y }) => (
        <div>
          <h1>Mouse position</h1>
          <p>X: {x}, Y: {y}</p>
          <Cursor x={x} y={y} />
        </div>
      )}
    </MouseTracker>
  );
}
```

### 3. Higher-Order Components (HOC) - Modern Pattern

```tsx
// Generic HOC with proper TypeScript
function withAuth<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> {
  return function AuthenticatedComponent(props: P) {
    const { user, loading } = useAuth();

    if (loading) return <Spinner />;
    if (!user) return <Navigate to="/login" />;

    return <Component {...props} />;
  };
}

// HOC for data fetching
function withData<T, P extends object>(
  Component: React.ComponentType<P & { data: T }>,
  fetcher: () => Promise<T>
) {
  return function DataComponent(props: P) {
    const [data, setData] = React.useState<T | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<Error | null>(null);

    React.useEffect(() => {
      fetcher()
        .then(setData)
        .catch(setError)
        .finally(() => setLoading(false));
    }, []);

    if (loading) return <Spinner />;
    if (error) return <Error error={error} />;
    if (!data) return null;

    return <Component {...props} data={data} />;
  };
}

// Usage
const AuthenticatedDashboard = withAuth(Dashboard);
const UserListWithData = withData<User[], {}>(
  UserList,
  () => fetch('/api/users').then(r => r.json())
);
```

### 4. Custom Hooks - Advanced Patterns

```tsx
// Generic data fetching hook with cache
function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    staleTime?: number;
    cacheTime?: number;
    refetchOnWindowFocus?: boolean;
  } = {}
) {
  const [data, setData] = React.useState<T | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [loading, setLoading] = React.useState(true);

  const cacheRef = React.useRef(new Map<string, T>());
  const timestampRef = React.useRef(new Map<string, number>());

  const fetchData = React.useCallback(async () => {
    // Check cache
    const cached = cacheRef.current.get(key);
    const timestamp = timestampRef.current.get(key);
    const isStale = !timestamp || Date.now() - timestamp > (options.staleTime ?? 0);

    if (cached && !isStale) {
      setData(cached);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await fetcher();
      cacheRef.current.set(key, result);
      timestampRef.current.set(key, Date.now());
      setData(result);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [key, fetcher, options.staleTime]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refetch on window focus
  React.useEffect(() => {
    if (!options.refetchOnWindowFocus) return;

    const handleFocus = () => fetchData();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchData, options.refetchOnWindowFocus]);

  const refetch = React.useCallback(() => {
    // Clear cache for this key
    cacheRef.current.delete(key);
    timestampRef.current.delete(key);
    fetchData();
  }, [key, fetchData]);

  return { data, error, loading, refetch };
}

// Advanced form hook
function useForm<T extends Record<string, any>>(
  initialValues: T,
  validationSchema?: (values: T) => Record<string, string>
) {
  const [values, setValues] = React.useState<T>(initialValues);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleChange = React.useCallback((name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[name as string];
      return newErrors;
    });
  }, []);

  const handleBlur = React.useCallback((name: keyof T) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  }, []);

  const validate = React.useCallback(() => {
    if (!validationSchema) return true;

    const validationErrors = validationSchema(values);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  }, [values, validationSchema]);

  const handleSubmit = React.useCallback(
    async (onSubmit: (values: T) => Promise<void>) => {
      setIsSubmitting(true);

      // Mark all fields as touched
      const allTouched = Object.keys(values).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {}
      );
      setTouched(allTouched);

      if (!validate()) {
        setIsSubmitting(false);
        return;
      }

      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validate]
  );

  const resetForm = React.useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  const getFieldProps = React.useCallback((name: keyof T) => ({
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => 
      handleChange(name, e.target.value),
    onBlur: () => handleBlur(name),
  }), [values, handleChange, handleBlur]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    getFieldProps,
  };
}

// Intersection Observer hook
function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLElement>, boolean] {
  const elementRef = React.useRef<HTMLElement>(null);
  const [isIntersecting, setIsIntersecting] = React.useState(false);

  React.useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      options
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [options]);

  return [elementRef, isIntersecting];
}

// Media query hook
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = React.useState(
    () => window.matchMedia(query).matches
  );

  React.useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handleChange = () => setMatches(mediaQuery.matches);

    // Modern browsers
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [query]);

  return matches;
}

// Local storage hook with sync across tabs
function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T) => void, () => void] {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading localStorage:', error);
      return initialValue;
    }
  });

  const setValue = React.useCallback((value: T) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
      // Trigger storage event for other tabs
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      console.error('Error setting localStorage:', error);
    }
  }, [key]);

  const removeValue = React.useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error('Error removing localStorage:', error);
    }
  }, [key, initialValue]);

  // Sync across tabs
  React.useEffect(() => {
    const handleStorageChange = () => {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error('Error syncing localStorage:', error);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue, removeValue];
}
```

### 5. React Server Components (RSC) Pattern

```tsx
// app/users/page.tsx - Server Component (default)
import { db } from '@/lib/db';
import { UserList } from './UserList';

// This runs on the server only
async function getUsers() {
  'use server'; // Server Action
  
  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
    },
  });
  
  return users;
}

// Server Component - no 'use client' needed
export default async function UsersPage() {
  // Fetch data directly in component
  const users = await getUsers();
  
  return (
    <div>
      <h1>Users</h1>
      {/* Pass server data to client component */}
      <UserList users={users} />
    </div>
  );
}

// app/users/UserList.tsx - Client Component
'use client';

import { useState } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export function UserList({ users }: { users: User[] }) {
  const [filter, setFilter] = useState('');
  
  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(filter.toLowerCase())
  );
  
  return (
    <div>
      <input
        type="text"
        placeholder="Filter users..."
        value={filter}
        onChange={e => setFilter(e.target.value)}
      />
      
      {filtered.map(user => (
        <div key={user.id}>
          <img src={user.avatar} alt={user.name} />
          <h3>{user.name}</h3>
          <p>{user.email}</p>
        </div>
      ))}
    </div>
  );
}
```

### 6. Suspense & Streaming Pattern

```tsx
import { Suspense } from 'react';

// Slow component
async function SlowData() {
  await new Promise(resolve => setTimeout(resolve, 2000));
  const data = await fetch('https://api.example.com/slow').then(r => r.json());
  
  return <div>{data.content}</div>;
}

// Fast component
async function FastData() {
  const data = await fetch('https://api.example.com/fast').then(r => r.json());
  return <div>{data.content}</div>;
}

// Streaming with Suspense boundaries
export default function Page() {
  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* Fast data loads immediately */}
      <Suspense fallback={<Skeleton />}>
        <FastData />
      </Suspense>
      
      {/* Slow data streams in when ready */}
      <Suspense fallback={<Skeleton />}>
        <SlowData />
      </Suspense>
      
      {/* Multiple suspense boundaries = progressive rendering */}
      <Suspense fallback={<Skeleton />}>
        <AnotherSlowComponent />
      </Suspense>
    </div>
  );
}

// Skeleton loader
function Skeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  );
}
```

### 7. Error Boundaries (Advanced)

```tsx
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log to error reporting service
    console.error('ErrorBoundary caught:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
    
    // Send to Sentry, LogRocket, etc.
    // Sentry.captureException(error, { contexts: { react: errorInfo } });
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.reset);
      }

      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <details>
            <summary>Error details</summary>
            <pre>{this.state.error.message}</pre>
            <pre>{this.state.error.stack}</pre>
          </details>
          <button onClick={this.reset}>Try again</button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage
function App() {
  return (
    <ErrorBoundary
      fallback={(error, reset) => (
        <div>
          <h1>Oops! Something broke</h1>
          <p>{error.message}</p>
          <button onClick={reset}>Reset</button>
        </div>
      )}
      onError={(error, errorInfo) => {
        // Send to monitoring service
        console.log('Error logged:', error, errorInfo);
      }}
    >
      <MyApp />
    </ErrorBoundary>
  );
}
```

---

## ⚡ Next.js 14+ Deep Dive

### 1. App Router Architecture

```typescript
// app/layout.tsx - Root Layout
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import { Analytics } from '@/components/Analytics';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: {
    default: 'My App',
    template: '%s | My App',
  },
  description: 'Advanced Next.js application',
  metadataBase: new URL('https://myapp.com'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://myapp.com',
    siteName: 'My App',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@myapp',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}

// app/providers.tsx - Client Components Wrapper
'use client';

import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
```

### 2. Advanced Server Actions

```typescript
// app/actions/users.ts
'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// Validation schema
const createUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  role: z.enum(['USER', 'ADMIN']),
});

// Server Action with validation
export async function createUser(formData: FormData) {
  // Check authentication
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  // Parse and validate data
  const rawData = {
    name: formData.get('name'),
    email: formData.get('email'),
    role: formData.get('role'),
  };

  const result = createUserSchema.safeParse(rawData);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const user = await db.user.create({
      data: result.data,
    });

    // Revalidate cache
    revalidatePath('/users');
    revalidateTag('user-list');

    return { success: true, data: user };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to create user',
    };
  }
}

// Optimistic update pattern
export async function toggleUserStatus(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  
  await db.user.update({
    where: { id: userId },
    data: { isActive: !user?.isActive },
  });

  revalidatePath('/users');
}

// Redirect after action
export async function deleteUser(userId: string) {
  await db.user.delete({ where: { id: userId } });
  revalidatePath('/users');
  redirect('/users');
}
```

### 3. Parallel Routes & Intercepting Routes

```typescript
// app/dashboard/@analytics/page.tsx
export default async function Analytics() {
  const data = await fetchAnalytics();
  return <AnalyticsChart data={data} />;
}

// app/dashboard/@users/page.tsx
export default async function Users() {
  const users = await fetchUsers();
  return <UserList users={users} />;
}

// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
  analytics,
  users,
}: {
  children: React.ReactNode;
  analytics: React.ReactNode;
  users: React.ReactNode;
}) {
  return (
    <div className="dashboard">
      <main>{children}</main>
      <aside>
        {analytics}
        {users}
      </aside>
    </div>
  );
}

// Intercepting routes for modals
// app/photos/[id]/page.tsx - Full page
export default function PhotoPage({ params }: { params: { id: string } }) {
  return <FullPhoto id={params.id} />;
}

// app/photos/(..)photos/[id]/page.tsx - Modal intercept
export default function PhotoModal({ params }: { params: { id: string } }) {
  return (
    <Modal>
      <Photo id={params.id} />
    </Modal>
  );
}
```

### 4. Route Handlers (API Routes)

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'edge'; // or 'nodejs'

// GET /api/users
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') ?? '1');
  const limit = parseInt(searchParams.get('limit') ?? '10');

  const users = await db.user.findMany({
    skip: (page - 1) * limit,
    take: limit,
  });

  return NextResponse.json({
    users,
    pagination: { page, limit },
  });
}

// POST /api/users
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate
    const schema = z.object({
      name: z.string(),
      email: z.string().email(),
    });
    
    const data = schema.parse(body);
    
    // Create user
    const user = await db.user.create({ data });
    
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// app/api/users/[id]/route.ts
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await db.user.findUnique({
    where: { id: params.id },
  });

  if (!user) {
    return NextResponse.json(
      { error: 'User not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(user);
}
```

### 5. Middleware for Authentication & Routing

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname } = request.nextUrl;

  // Public paths
  const publicPaths = ['/login', '/register', '/'];
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // Redirect to login if not authenticated
  if (!token) {
    const url = new URL('/login', request.url);
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }

  // Admin-only routes
  if (pathname.startsWith('/admin') && token.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  // Add custom headers
  const response = NextResponse.next();
  response.headers.set('x-user-id', token.sub!);
  response.headers.set('x-user-role', token.role as string);

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
```

### 6. Incremental Static Regeneration (ISR)

```typescript
// app/blog/[slug]/page.tsx
interface Post {
  slug: string;
  title: string;
  content: string;
  publishedAt: Date;
}

// Generate static params at build time
export async function generateStaticParams() {
  const posts = await db.post.findMany({
    select: { slug: true },
  });

  return posts.map(post => ({
    slug: post.slug,
  }));
}

// Revalidate every 60 seconds
export const revalidate = 60;

export default async function BlogPost({
  params,
}: {
  params: { slug: string };
}) {
  const post = await db.post.findUnique({
    where: { slug: params.slug },
  });

  if (!post) {
    notFound();
  }

  return (
    <article>
      <h1>{post.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}

// Dynamic metadata
export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const post = await db.post.findUnique({
    where: { slug: params.slug },
  });

  return {
    title: post?.title,
    description: post?.excerpt,
    openGraph: {
      title: post?.title,
      description: post?.excerpt,
      images: [post?.coverImage],
    },
  };
}
```

---

## 📘 TypeScript Advanced Patterns

### 1. Utility Types & Generics

```typescript
// Advanced utility types
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

// Conditional types
type IsString<T> = T extends string ? true : false;
type NonNullable<T> = T extends null | undefined ? never : T;

// Template literal types
type EventName = 'click' | 'focus' | 'blur';
type EventHandler<T extends EventName> = `on${Capitalize<T>}`;
// Result: 'onClick' | 'onFocus' | 'onBlur'

// Mapped types
type ReadonlyObject<T> = {
  readonly [P in keyof T]: T[P];
};

type OptionalObject<T> = {
  [P in keyof T]?: T[P];
};

// Generic constraints
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// Advanced generics
interface Repository<T> {
  find(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(data: Omit<T, 'id' | 'createdAt'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

class UserRepository implements Repository<User> {
  async find(id: string): Promise<User | null> {
    return db.user.findUnique({ where: { id } });
  }

  async findAll(): Promise<User[]> {
    return db.user.findMany();
  }

  async create(data: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    return db.user.create({ data });
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    return db.user.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await db.user.delete({ where: { id } });
  }
}
```

### 2. Discriminated Unions

```typescript
// Type-safe state machine
type LoadingState = {
  status: 'loading';
};

type SuccessState<T> = {
  status: 'success';
  data: T;
};

type ErrorState = {
  status: 'error';
  error: Error;
};

type AsyncState<T> = LoadingState | SuccessState<T> | ErrorState;

// Type-safe handling
function renderState<T>(state: AsyncState<T>) {
  switch (state.status) {
    case 'loading':
      return <Spinner />;
    case 'success':
      return <div>{JSON.stringify(state.data)}</div>;
    case 'error':
      return <Error error={state.error} />;
  }
}

// Payment method with discriminated union
type CreditCardPayment = {
  type: 'credit_card';
  cardNumber: string;
  expiryDate: string;
  cvv: string;
};

type PayPalPayment = {
  type: 'paypal';
  email: string;
};

type BankTransferPayment = {
  type: 'bank_transfer';
  accountNumber: string;
  routingNumber: string;
};

type Payment = CreditCardPayment | PayPalPayment | BankTransferPayment;

function processPayment(payment: Payment) {
  switch (payment.type) {
    case 'credit_card':
      // TypeScript knows payment is CreditCardPayment
      return processCreditCard(payment.cardNumber, payment.cvv);
    case 'paypal':
      return processPayPal(payment.email);
    case 'bank_transfer':
      return processBankTransfer(payment.accountNumber);
  }
}
```

### 3. Advanced Type Guards

```typescript
// User-defined type guards
function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

function isArray<T>(value: unknown): value is T[] {
  return Array.isArray(value);
}

// Complex type guard
interface User {
  id: string;
  name: string;
  email: string;
}

function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value &&
    'email' in value &&
    typeof (value as User).id === 'string' &&
    typeof (value as User).name === 'string' &&
    typeof (value as User).email === 'string'
  );
}

// Generic type guard
function hasProperty<K extends PropertyKey>(
  obj: object,
  key: K
): obj is Record<K, unknown> {
  return key in obj;
}

// Usage
if (hasProperty(user, 'email')) {
  console.log(user.email); // TypeScript knows user has email
}

// Assert function
function assertIsUser(value: unknown): asserts value is User {
  if (!isUser(value)) {
    throw new Error('Value is not a User');
  }
}

// Usage
function processUser(value: unknown) {
  assertIsUser(value);
  // TypeScript now knows value is User
  console.log(value.email);
}
```

### 4. Branded Types (Nominal Typing)

```typescript
// Create branded types for type safety
type Brand<K, T> = K & { __brand: T };

type UserId = Brand<string, 'UserId'>;
type PostId = Brand<string, 'PostId'>;
type Email = Brand<string, 'Email'>;

// Constructor functions
function createUserId(id: string): UserId {
  return id as UserId;
}

function createPostId(id: string): PostId {
  return id as PostId;
}

function createEmail(email: string): Email {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Invalid email');
  }
  return email as Email;
}

// Now these are type-safe
function getUser(id: UserId): Promise<User> {
  return db.user.findUnique({ where: { id } });
}

function getPost(id: PostId): Promise<Post> {
  return db.post.findUnique({ where: { id } });
}

// Usage
const userId = createUserId('user-123');
const postId = createPostId('post-456');

getUser(userId); // ✅ OK
getUser(postId); // ❌ Type error!
```

---

## 🔄 State Management Architecture

### 1. Zustand (Modern, Minimal)

```typescript
import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  refreshToken: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        user: null,
        token: null,
        isLoading: false,

        login: async (email, password) => {
          set({ isLoading: true });
          
          try {
            const response = await fetch('/api/auth/login', {
              method: 'POST',
              body: JSON.stringify({ email, password }),
            });
            
            const data = await response.json();
            
            set({
              user: data.user,
              token: data.token,
              isLoading: false,
            });
          } catch (error) {
            set({ isLoading: false });
            throw error;
          }
        },

        logout: () => {
          set({ user: null, token: null });
        },

        updateUser: (data) => {
          set((state) => {
            if (state.user) {
              state.user = { ...state.user, ...data };
            }
          });
        },

        refreshToken: async () => {
          const { token } = get();
          if (!token) return;

          const response = await fetch('/api/auth/refresh', {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          const data = await response.json();
          set({ token: data.token });
        },
      })),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          token: state.token,
        }),
      }
    )
  )
);

// Selectors for optimal re-renders
export const useUser = () => useAuthStore((state) => state.user);
export const useToken = () => useAuthStore((state) => state.token);
export const useIsAuthenticated = () => useAuthStore((state) => !!state.token);

// Usage in components
function Profile() {
  const user = useUser();
  const updateUser = useAuthStore((state) => state.updateUser);

  return (
    <div>
      <h1>{user?.name}</h1>
      <button onClick={() => updateUser({ name: 'New Name' })}>
        Update Name
      </button>
    </div>
  );
}
```

### 2. Jotai (Atomic State)

```typescript
import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

// Primitive atoms
const countAtom = atom(0);
const userAtom = atom<User | null>(null);

// Derived atoms
const doubledCountAtom = atom((get) => get(countAtom) * 2);

// Writable derived atom
const incrementAtom = atom(
  (get) => get(countAtom),
  (get, set) => set(countAtom, get(countAtom) + 1)
);

// Async atom
const usersAtom = atom(async () => {
  const response = await fetch('/api/users');
  return response.json();
});

// Atom with storage persistence
const themeAtom = atomWithStorage<'light' | 'dark'>('theme', 'light');

// Atom family (dynamic atoms)
const todoAtomFamily = atomFamily((id: string) =>
  atom<Todo | null>(null)
);

// Usage
function Counter() {
  const [count, setCount] = useAtom(countAtom);
  const doubled = useAtomValue(doubledCountAtom);
  const increment = useSetAtom(incrementAtom);

  return (
    <div>
      <p>Count: {count}</p>
      <p>Doubled: {doubled}</p>
      <button onClick={increment}>Increment</button>
    </div>
  );
}

// Async usage with Suspense
function UserList() {
  const users = useAtomValue(usersAtom);

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <UserList />
    </Suspense>
  );
}
```

### 3. Redux Toolkit (Enterprise)

```typescript
import { createSlice, createAsyncThunk, configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

// Async thunk
export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (page: number = 1) => {
    const response = await fetch(`/api/users?page=${page}`);
    return response.json();
  }
);

// Slice
interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
  page: number;
}

const initialState: UsersState = {
  users: [],
  loading: false,
  error: null,
  page: 1,
};

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setPage: (state, action) => {
      state.page = action.payload;
    },
    clearUsers: (state) => {
      state.users = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch users';
      });
  },
});

export const { setPage, clearUsers } = usersSlice.actions;

// Store
export const store = configureStore({
  reducer: {
    users: usersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Usage
function UserList() {
  const dispatch = useAppDispatch();
  const { users, loading, error } = useAppSelector((state) => state.users);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  if (loading) return <Spinner />;
  if (error) return <Error message={error} />;

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

---

## ⚡ Performance Optimization Mastery

### 1. React Performance Patterns

```tsx
// Memoization
import { memo, useMemo, useCallback } from 'react';

// Memo component - prevents re-renders
const ExpensiveComponent = memo(function ExpensiveComponent({ 
  data, 
  onUpdate 
}: {
  data: ComplexData;
  onUpdate: (id: string) => void;
}) {
  return <div>{/* Render complex data */}</div>;
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.data.id === nextProps.data.id;
});

// useMemo for expensive calculations
function DataTable({ items }: { items: Item[] }) {
  const sortedItems = useMemo(() => {
    return items
      .filter(item => item.isActive)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);

  return <Table data={sortedItems} />;
}

// useCallback for stable function references
function Parent() {
  const [count, setCount] = useState(0);

  // Without useCallback, this creates a new function on every render
  const handleClick = useCallback(() => {
    setCount(c => c + 1);
  }, []); // Empty deps = function never changes

  return <Child onClick={handleClick} />;
}

const Child = memo(({ onClick }: { onClick: () => void }) => {
  console.log('Child rendered');
  return <button onClick={onClick}>Click</button>;
});
```

### 2. Code Splitting & Lazy Loading

```tsx
import { lazy, Suspense, ComponentType } from 'react';

// Dynamic import
const Dashboard = lazy(() => import('./Dashboard'));
const Settings = lazy(() => import('./Settings'));

// Named export
const Profile = lazy(() =>
  import('./Profile').then(module => ({ default: module.Profile }))
);

// With delay (avoid flash of loading)
function lazyWithDelay<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  delay: number = 300
) {
  return lazy(() =>
    Promise.all([
      importFn(),
      new Promise(resolve => setTimeout(resolve, delay))
    ]).then(([module]) => module)
  );
}

const HeavyChart = lazyWithDelay(() => import('./HeavyChart'), 500);

// Route-based code splitting
import { createBrowserRouter } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        lazy: () => import('./routes/Home'),
      },
      {
        path: 'dashboard',
        lazy: () => import('./routes/Dashboard'),
      },
      {
        path: 'settings',
        lazy: () => import('./routes/Settings'),
      },
    ],
  },
]);

// Usage with Suspense boundaries
function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

### 3. Virtual Scrolling

```tsx
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';

function VirtualList({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50, // Estimated height of each item
    overscan: 5, // Render 5 extra items above/below viewport
  });

  return (
    <div
      ref={parentRef}
      style={{
        height: '600px',
        overflow: 'auto',
      }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <Item data={items[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Dynamic size virtual list
function DynamicVirtualList({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    // Measure actual size after render
    measureElement:
      typeof window !== 'undefined' && navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
  });

  return (
    <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            data-index={virtualItem.index}
            ref={virtualizer.measureElement}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <DynamicItem data={items[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 4. Web Workers

```typescript
// worker.ts
self.addEventListener('message', (event) => {
  const { data, type } = event.data;

  switch (type) {
    case 'PROCESS_DATA':
      const result = processLargeDataset(data);
      self.postMessage({ type: 'RESULT', data: result });
      break;

    case 'CALCULATE':
      const calculation = performHeavyCalculation(data);
      self.postMessage({ type: 'CALCULATION_RESULT', data: calculation });
      break;
  }
});

function processLargeDataset(data: any[]) {
  // Heavy processing that would block main thread
  return data.map(item => ({
    ...item,
    processed: true,
    timestamp: Date.now(),
  }));
}

// useWorker hook
function useWorker<T, R>(workerPath: string) {
  const workerRef = useRef<Worker | null>(null);
  const [result, setResult] = useState<R | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    workerRef.current = new Worker(new URL(workerPath, import.meta.url));

    workerRef.current.onmessage = (event) => {
      setResult(event.data.data);
      setLoading(false);
    };

    workerRef.current.onerror = (error) => {
      setError(error as any);
      setLoading(false);
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, [workerPath]);

  const execute = useCallback((data: T, type: string) => {
    setLoading(true);
    setError(null);
    workerRef.current?.postMessage({ type, data });
  }, []);

  return { result, loading, error, execute };
}

// Usage
function DataProcessor() {
  const { result, loading, execute } = useWorker<RawData[], ProcessedData[]>(
    './worker.ts'
  );

  const handleProcess = () => {
    execute(largeDataset, 'PROCESS_DATA');
  };

  return (
    <div>
      <button onClick={handleProcess} disabled={loading}>
        {loading ? 'Processing...' : 'Process Data'}
      </button>
      {result && <Results data={result} />}
    </div>
  );
}
```

### 5. Image Optimization

```tsx
// Next.js Image component (best practice)
import Image from 'next/image';

function OptimizedImage() {
  return (
    <div>
      {/* Automatic optimization */}
      <Image
        src="/hero.jpg"
        alt="Hero"
        width={1200}
        height={600}
        priority // LCP image
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,..."
        sizes="(max-width: 768px) 100vw, 50vw"
      />

      {/* Responsive images */}
      <Image
        src="/product.jpg"
        alt="Product"
        fill
        style={{ objectFit: 'cover' }}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
  );
}

// Progressive image loading
function ProgressiveImage({ src, placeholder }: {
  src: string;
  placeholder: string;
}) {
  const [imgSrc, setImgSrc] = useState(placeholder);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const img = new window.Image();
    img.src = src;
    img.onload = () => {
      setImgSrc(src);
      setLoading(false);
    };
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt=""
      style={{
        filter: loading ? 'blur(10px)' : 'none',
        transition: 'filter 0.3s',
      }}
    />
  );
}

// Lazy loading with Intersection Observer
function LazyImage({ src, alt }: { src: string; alt: string }) {
  const [inView, setInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <img
      ref={imgRef}
      src={inView ? src : ''}
      alt={alt}
      loading="lazy"
    />
  );
}
```

### 6. Bundle Size Optimization

```javascript
// webpack.config.js
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          priority: 10,
        },
        common: {
          minChunks: 2,
          priority: 5,
          reuseExistingChunk: true,
        },
      },
    },
    runtimeChunk: 'single',
  },
};

// Analyze bundle size
// npm run build -- --analyze

// Tree-shaking (remove unused code)
// Use ES6 imports, not CommonJS
import { specific } from 'library'; // ✅
const library = require('library'); // ❌

// Dynamic imports for large libraries
import('moment').then(moment => {
  // Use moment only when needed
});

// Use lighter alternatives
// moment.js (68KB) → day.js (2KB)
// lodash (71KB) → lodash-es (24KB) + tree-shaking
```

---

*This is Part 1 of the Advanced Frontend Developer Guide. Due to length, the remaining sections (Modern CSS, Animations, Build Tools, Testing, Accessibility, SEO, Security, Design Systems, Browser APIs, Architecture, Micro-Frontends, PWA, WebAssembly, GraphQL, and Deployment) would continue with the same depth and detail.*

---

**Would you like me to continue with the remaining sections?**

This guide already covers:
- ✅ Advanced React Patterns (7 patterns)
- ✅ Next.js 14+ Deep Dive (6 advanced topics)
- ✅ TypeScript Advanced Patterns (4 advanced topics)
- ✅ State Management Architecture (3 solutions)
- ✅ Performance Optimization (6 techniques)

**Still to cover:**
- Modern CSS Architecture
- Animation & Interaction Design
- Build Tools & Bundlers
- Testing Strategies
- Accessibility Mastery
- SEO & Core Web Vitals
- Security Best Practices
- Design Systems
- Advanced Browser APIs
- Frontend Architecture Patterns
- Micro-Frontends
- Progressive Web Apps
- WebAssembly
- GraphQL Client Architecture
- Advanced Deployment

---

**Status:** Part 1 Complete (5/20 sections)  
**File saved:** `ADVANCED_FRONTEND_DEVELOPER_GUIDE.md`
