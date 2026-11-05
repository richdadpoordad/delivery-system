/** Role → dashboard URL. Keep this out of middleware.ts so client pages can import it safely. */
export function dashboardPath(role: string): string {
  const r = (role || '').toLowerCase();
  if (r === 'admin' || r === 'administrator' || r === 'dispatcher') return '/dashboard/admin';
  if (r === 'driver' || r === 'delivery_worker') return '/dashboard/driver';
  if (r === 'courier') return '/dashboard/courier';
  if (r === 'vendor') return '/dashboard/vendor';
  return '/dashboard/customer';
}

export function isPendingRole(role?: string | null): boolean {
  const r = (role || '').toLowerCase();
  return !r || r === 'pending';
}
