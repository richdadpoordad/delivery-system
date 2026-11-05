/**
 * Hook to apply scrollbar styling to a specific element
 * Usage: Add the class from this hook to any scrollable element
 */

export const useScrollbarClass = (dashboardType: 'customer' | 'driver' | 'vendor' | 'admin' = 'customer') => {
  const scrollbarClasses = {
    customer: 'sidebar-customer',
    driver: 'sidebar-driver',
    vendor: 'sidebar-vendor',
    admin: 'sidebar-admin',
  };

  return scrollbarClasses[dashboardType];
};

export const getScrollbarClass = (dashboardType: 'customer' | 'driver' | 'vendor' | 'admin' = 'customer') => {
  const scrollbarClasses = {
    customer: 'sidebar-customer',
    driver: 'sidebar-driver',
    vendor: 'sidebar-vendor',
    admin: 'sidebar-admin',
  };

  return scrollbarClasses[dashboardType];
};

// Usage in components:
// <aside className={`overflow-y-auto ${useScrollbarClass('driver')}`}>
