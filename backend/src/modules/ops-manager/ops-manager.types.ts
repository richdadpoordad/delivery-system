export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'NORMAL';

export type AlertCategory =
  | 'payment_failure'
  | 'suspected_breach'
  | 'system_or_ai_down'
  | 'stuck_order'
  | 'no_available_driver'
  | 'unusual_refunds'
  | 'low_stock'
  | 'slow_responses'
  | 'rising_ai_cost';

export interface OpsAlert {
  id: string;
  groupKey: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  cause: string;
  actionTaken: string;
  adminActionRequired: string;
  occurrences: number;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  escalated: boolean;
  escalatedAt?: string;
  notificationChannel?: 'email_and_sms' | 'dashboard_only';
  createdAt: string;
  lastSeenAt: string;
}

export interface OpsActionRecord {
  id: string;
  type: 'reassign_order' | 'pause_vendor' | 'notify_customer' | 'auto_refund' | 'payout_sent';
  targetId: string;
  reversible: boolean;
  moneySent: boolean;
  reason: string;
  undone: boolean;
  undoneBy?: string;
  undoneAt?: string;
  followUpStatus?: 'none' | 'manual_followup';
  createdAt: string;
}

export interface DriverApprovalInput {
  driverId: string;
  userId?: string;
  fullName?: string | null;
  phone?: string | null;
  vehicleType?: string | null;
  licenseNumber?: string | null;
  licensePlate?: string | null;
  isEmailVerified?: boolean;
  documentCount?: number;
}

export interface DriverApprovalAssessment {
  driverId: string;
  score: number;
  recommendation: 'READY_FOR_ADMIN_APPROVAL' | 'NEEDS_INFO' | 'HOLD_FOR_REVIEW';
  missingFields: string[];
  reasons: string[];
  requiresAdminApproval: true;
  usedFallback: boolean;
}
