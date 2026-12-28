/**
 * Unified theme configuration for Smart Delivery System
 * Ensures consistent colors, gradients, and styles across all pages
 */

export const theme = {
  // Primary Colors
  primary: {
    emerald: '#10b981',
    emeraldDark: '#059669',
    emeraldLight: '#6ee7b7',
  },

  // Secondary Colors (Dashboard accent colors)
  secondary: {
    blue: '#3b82f6',
    blueDark: '#1d4ed8',
    teal: '#14b8a6',
    purple: '#8b5cf6',
  },

  // Neutral Colors
  neutral: {
    white: '#ffffff',
    black: '#000000',
    slate50: '#f8fafc',
    slate100: '#f1f5f9',
    slate200: '#e2e8f0',
    slate300: '#cbd5e1',
    slate400: '#94a3b8',
    slate500: '#64748b',
    slate600: '#475569',
    slate700: '#334155',
    slate800: '#1e293b',
    slate900: '#0f172a',
    slate950: '#020617',
  },

  // Status Colors
  status: {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
  },

  // Gradients
  gradients: {
    primary: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    secondary: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
    dark: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(30, 41, 59, 0.8))',
    light: 'linear-gradient(135deg, rgba(248, 250, 252, 0.95), rgba(241, 245, 249, 0.95))',
  },

  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    xxl: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    glow: '0 0 20px rgba(16, 185, 129, 0.3)',
  },

  // Border Radius
  radius: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    full: '9999px',
  },

  // Transitions
  transitions: {
    fast: 'all 0.15s ease',
    normal: 'all 0.3s ease',
    slow: 'all 0.5s ease',
  },

  // Font Sizes
  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '36px',
  },

  // Breakpoints
  breakpoints: {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Z-Index Scale
  zIndex: {
    hide: -1,
    base: 0,
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    backdrop: 1040,
    offcanvas: 1050,
    modal: 1060,
    popover: 1070,
    tooltip: 1080,
    notification: 1090,
    loader: 9999,
  },

  // Dashboard Colors by Role
  roles: {
    customer: {
      primary: '#10b981',
      secondary: '#6ee7b7',
      accent: 'rgba(16, 185, 129, 0.1)',
    },
    driver: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      accent: 'rgba(59, 130, 246, 0.1)',
    },
    vendor: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      accent: 'rgba(59, 130, 246, 0.1)',
    },
    admin: {
      primary: '#8b5cf6',
      secondary: '#a78bfa',
      accent: 'rgba(139, 92, 246, 0.1)',
    },
  },
} as const;

/**
 * Get CSS variables for theme
 */
export const getCSSVariables = () => ({
  '--primary': theme.primary.emerald,
  '--primary-dark': theme.primary.emeraldDark,
  '--secondary': theme.secondary.blue,
  '--error': theme.status.error,
  '--success': theme.status.success,
  '--warning': theme.status.warning,
});
