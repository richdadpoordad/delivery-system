// ─── Dashboard shared types ────────────────────────────────────────────────

/** The three role types that exist in the system */
export type DashboardRole = 'admin' | 'customer' | 'vendor' | 'driver';

// ─── Sidebar / Navigation ──────────────────────────────────────────────────

export interface NavItem {
  label:  string;
  href:   string;
  icon:   string;
  badge?: string | number;
}

// ─── Stat card ─────────────────────────────────────────────────────────────

export type StatColor =
  | 'pink' | 'cyan' | 'violet' | 'emerald'
  | 'amber' | 'blue' | 'rose' | 'orange';

export interface StatCardProps {
  label:  string;
  value:  string | number;
  sub?:   string;
  icon:   string;
  trend?: { value: string; up: boolean };
  color?: StatColor;
}

// ─── Orders ────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'On the way'
  | 'Delivered'
  | 'Cancelled';

export type StatusColor = 'emerald' | 'blue' | 'amber' | 'red' | 'slate';

export interface Order {
  id:          string;
  vendor:      string;
  customer?:   string;
  items:       string;
  total:       string;
  status:      OrderStatus;
  statusColor: StatusColor;
  time:        string;
  icon:        string;
}

export interface ActiveOrder {
  id:          string;
  vendor:      string;
  total:       string;
  driver:      string;
  driverPhone: string;
  eta:         string;
  steps:       string[];
  currentStep: number;
}

// ─── Admin-specific ────────────────────────────────────────────────────────

export interface UserRow {
  id:     string;
  name:   string;
  email:  string;
  role:   'CUSTOMER' | 'VENDOR' | 'ADMIN' | 'DRIVER';
  status: 'Active' | 'Suspended' | 'Pending';
  joined: string;
}

export interface FinanceSummary {
  label:  string;
  value:  string;
  color:  StatColor;
  icon:   string;
  trend?: { value: string; up: boolean };
}

// ─── Vendor-specific ───────────────────────────────────────────────────────

export interface Product {
  id:       string;
  name:     string;
  price:    string;
  category: string;
  stock:    'In Stock' | 'Low Stock' | 'Out of Stock';
  icon:     string;
}

export interface IncomingOrder extends Order {
  table?: string;
}

