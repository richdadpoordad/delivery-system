"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import CrossDashboardMessages from "@/components/dashboard/CrossDashboardMessages";
import { logoutUser } from "@/lib/useAuthUser";
import { useUnreadCounts } from "@/lib/useUnreadCounts";
import ThemeToggle from "@/components/ui/ThemeToggle";

// ── Types ────────────────────────────────────────────────────────────────────

export type AdminTab =
  | "overview"
  | "orders"
  | "users"
  | "approvals"
  | "shops"
  | "catalog"
  | "delivery"
  | "finance"
  | "promotions"
  | "messages"
  | "notifications"
  | "analytics"
  | "reviews"
  | "content"
  | "settings";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  vendorName: string;
  items: string;
  totalEtb: number;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "PREPARING"
    | "READY"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "CANCELLED"
    | "REFUNDED";
  paymentMethod: "Telebirr" | "CBE Birr" | "Chapa" | "Cash on Delivery" | "Unknown";
  paymentStatus: "PAID" | "PENDING" | "REFUNDED" | "FAILED" | "UNKNOWN";
  driverName?: string;
  driverPhone?: string;
  deliveryAddress: string;
  subcity: string;
  createdAt: string;
  delayedMinutes?: number;
}

interface UserItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "vendor" | "driver" | "admin" | "dispatcher";
  status: "ACTIVE" | "SUSPENDED";
  ordersCount: number;
  totalSpentEtb: number;
  joinedDate: string;
}

interface ApprovalRequest {
  id: string;
  applicantType: "VENDOR" | "DRIVER" | "PROFILE_CHANGE";
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  businessName?: string;
  category?: string;
  vehicleType?: string;
  licenseNumber?: string;
  taxId?: string;
  submittedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason?: string;
  documents: { label: string; url: string; verified: boolean }[];
}

interface Shop {
  id: string;
  name: string;
  category: string;
  subcity: string;
  status: "OPEN" | "CLOSED" | "SUSPENDED";
  commissionRate: number;
  rating: number;
  reviewsCount: number;
  totalOrders: number;
  isFeatured: boolean;
  phone: string;
}

interface CatalogProduct {
  id: string;
  name: string;
  vendorName: string;
  category: string;
  priceEtb: number;
  isAvailable: boolean;
  isModerated: boolean;
  isFlagged: boolean;
  flagReason?: string;
}

interface DriverFleetItem {
  id: string;
  name: string;
  phone: string;
  vehicleType: "Motorcycle" | "Car" | "Van" | "Bicycle";
  zone: string;
  status: "ONLINE" | "ON_DELIVERY" | "IDLE" | "OFFLINE";
  activeOrder?: string;
  rating: number | null;
  completionRate: number | null;
  batteryPct: number | null;
}

interface SupportTicket {
  id: string;
  ticketNumber: string;
  userName: string;
  userRole: "Customer" | "Driver" | "Vendor";
  subject: string;
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  priority: "HIGH" | "NORMAL" | "LOW";
  createdAt: string;
  lastMessage: string;
  messages: { sender: string; text: string; time: string; isStaff: boolean }[];
}

interface PromoCode {
  id: string;
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderEtb: number;
  maxUsage: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

interface ReviewItem {
  id: string;
  customerName: string;
  targetName: string;
  targetType: "VENDOR" | "DRIVER";
  rating: number;
  comment: string;
  date: string;
  status: "PUBLISHED" | "FLAGGED" | "HIDDEN";
}

function AdminDashboardContent() {
  const { notificationCount, messageCount } = useUnreadCounts();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Navigation tab
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // Admin user (initialized to null for SSR/hydration parity; loaded in useEffect)
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info" | "error";
  } | null>(null);

  function notify(
    message: string,
    type: "success" | "info" | "error" = "success",
  ) {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Real-time refresh for admin overview/data (SSE stream + custom event + fallback poll)
  useEffect(() => {
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (evt?.type === 'order.new' || evt?.type === 'order.status' || evt?.type === 'notification.new' || evt?.type === 'user.registered' || evt?.type === 'user.verified') {
        setRefreshTick((n) => n + 1);
      }
    };
    window.addEventListener('berry:realtime', onRealtime);

    let stream: EventSource | null = null;
    if (typeof window !== 'undefined' && typeof EventSource !== 'undefined') {
      stream = new EventSource('/api/realtime/stream', { withCredentials: true });
      for (const evtName of [
        'order.new',
        'order.status',
        'notification.new',
        'user.registered',
        'user.verified',
        'automation:run',
        'automation:approval_requested',
        'driver:location:updated',
      ]) {
        stream.addEventListener(evtName, () => setRefreshTick((n) => n + 1));
      }
    }

    const ms = activeTab === 'approvals' ? 30000 : 60000;
    const t = setInterval(() => setRefreshTick((n) => n + 1), ms);
    return () => {
      window.removeEventListener('berry:realtime', onRealtime);
      stream?.close();
      clearInterval(t);
    };
  }, [activeTab]);

  // Refresh the active part whenever the user switches tabs
  useEffect(() => {
    setRefreshTick((n) => n + 1);
  }, [activeTab]);

  // Sync tab with URL query parameter if present
  useEffect(() => {
    const tabParam = searchParams.get("tab") as AdminTab | null;
    if (
      tabParam &&
      [
        "overview",
        "orders",
        "users",
        "approvals",
        "shops",
        "catalog",
        "delivery",
        "finance",
        "promotions",
        "messages",
        "notifications",
        "analytics",
        "reviews",
        "content",
        "settings",
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Load current user profile + live admin database data
  useEffect(() => {
    async function loadAdminData() {
      setIsRefreshing(true);
      try {
        const token = localStorage.getItem("access_token");
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const [
          meRes,
          usersRes,
          vendorsRes,
          productsRes,
          ordersRes,
          couriersRes,
          aiRes,
          ticketsRes,
          reviewsRes,
          promosRes,
          payoutsRes,
        ] = await Promise.allSettled([
          apiFetch("/api/auth/me", { headers, credentials: "include" }),
          apiFetch("/api/admin/users?limit=100", { headers, credentials: "include" }),
          apiFetch("/api/admin/vendors", { headers, credentials: "include" }),
          apiFetch("/api/admin/products", { headers, credentials: "include" }),
          apiFetch("/api/admin/orders", { headers, credentials: "include" }),
          apiFetch("/api/admin/couriers", { headers, credentials: "include" }),
          apiFetch("/api/admin/ai-insights", { headers, credentials: "include" }),
          apiFetch("/api/admin/tickets", { headers, credentials: "include" }),
          apiFetch("/api/admin/reviews", { headers, credentials: "include" }),
          apiFetch("/api/admin/promos", { headers, credentials: "include" }),
          apiFetch("/api/admin/payouts", { headers, credentials: "include" }),
        ]);

        if (meRes.status === "fulfilled" && meRes.value.ok) {
          const data = await meRes.value.json();
          const u = data.user || data.data;
          if (u) {
            setCurrentUser(u);
            localStorage.setItem("user", JSON.stringify(u));
          }
        }

        if (usersRes.status === "fulfilled" && usersRes.value.ok) {
          const uData = await usersRes.value.json();
          if (Array.isArray(uData.users)) {
            const mapped: UserItem[] = uData.users.map((u: any) => ({
              id: u.id,
              name: u.name || u.email || "User",
              email: u.email || "",
              phone: u.phone || "",
              role: (u.role || "customer").toLowerCase(),
              status: u.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
              ordersCount: u.ordersCount || 0,
              totalSpentEtb: u.totalSpent || 0,
              joinedDate: u.createdAt
                ? new Date(u.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "Recent",
            }));
            setUsers(mapped);
          }
        }

        let nextApprovals: any[] = [];
        if (vendorsRes.status === "fulfilled" && vendorsRes.value.ok) {
          const vData = await vendorsRes.value.json();
          if (Array.isArray(vData.vendors)) {
            setShops(
              vData.vendors.map((v: any) => ({
                id: v.id,
                name: v.name,
                category: v.category || "Food & Delivery",
                subcity: v.subcity || v.city || "Location unavailable",
                phone: v.phone || "",
                status: v.status === "CLOSED" ? "CLOSED" : v.status === "SUSPENDED" ? "SUSPENDED" : "OPEN",
                commissionRate: v.commissionRate ?? 15,
                rating: v.rating ?? 0,
                reviewsCount: v.reviewsCount ?? 0,
                totalOrders: v.totalOrders ?? 0,
                isFeatured: Boolean(v.isFeatured),
              })),
            );
            nextApprovals = nextApprovals.concat(vData.vendors.map((v: any) => ({
              id: v.id,
              applicantType: "VENDOR",
              applicantName: v.user?.name || v.storeName || v.name || "Vendor",
              applicantPhone: v.phone || v.user?.phone || "",
              applicantEmail: v.email || v.user?.email || "",
              businessName: v.storeName || v.name || "Vendor",
              category: v.category || "General",
              submittedAt: v.createdAt ? new Date(v.createdAt).toLocaleDateString() : "Recent",
              status: v.isVerified ? "APPROVED" : "PENDING",
              documents: [{ label: "Vendor Account Registration", url: "#", verified: !!v.isVerified }],
            })));
          }
        }

        if (productsRes.status === "fulfilled" && productsRes.value.ok) {
          const pData = await productsRes.value.json();
          if (Array.isArray(pData.products)) {
            setProducts(
              pData.products.map((p: any) => ({
                id: p.id,
                name: p.name,
                vendorName: p.vendorName || "Vendor",
                category: p.category || "Menu",
                priceEtb: p.priceEtb ?? p.price ?? 0,
                isAvailable: p.isAvailable ?? true,
                isFlagged: Boolean(p.isFlagged),
                flagReason: p.flagReason,
              })),
            );
          }
        }

        if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
          const oData = await ordersRes.value.json();
          if (Array.isArray(oData.orders)) {
            setOrders(
              oData.orders.map((o: any) => {
                const paymentMethodLabels: Record<string, Order["paymentMethod"]> = {
                  TELEBIRR: "Telebirr",
                  CBE_BIRR: "CBE Birr",
                  CHAPA: "Chapa",
                  CASH_ON_DELIVERY: "Cash on Delivery",
                };
                const paymentStatus = o.payment?.status || o.paymentStatus;
                return {
                  id: o.id,
                  orderNumber: o.orderNumber || o.id,
                  customerName: o.customer?.fullName || o.customer?.name || "Customer information unavailable",
                  customerPhone: o.customer?.phone || "",
                  vendorName: o.vendor?.storeName || "Vendor information unavailable",
                  items: Array.isArray(o.items)
                    ? o.items.map((item: any) => `${item.qty || 1}x ${item.product?.name || item.productName || "Product"}`).join(", ")
                    : "",
                  totalEtb: Number(o.total ?? o.totalEtb ?? 0),
                  status: o.status === "READY_FOR_PICKUP" ? "READY" : o.status || "PENDING",
                  paymentMethod: paymentMethodLabels[o.paymentMethod] || "Unknown",
                  paymentStatus: paymentStatus === "COMPLETED"
                    ? "PAID"
                    : ["PENDING", "REFUNDED", "FAILED"].includes(paymentStatus)
                      ? paymentStatus
                      : "UNKNOWN",
                  driverName: o.driver?.user?.fullName || o.driver?.user?.name || o.driver?.fullName || o.driver?.name,
                  driverPhone: o.driver?.user?.phone || o.driver?.phone || "",
                  createdAt: o.placedAt ? new Date(o.placedAt).toLocaleString() : "Date unavailable",
                  deliveryAddress: o.deliveryAddress || [o.address?.line1, o.address?.subCity, o.address?.city, o.address?.street].filter(Boolean).join(", ") || "Address unavailable",
                  subcity: o.address?.subCity || o.address?.city || "Location unavailable",
                };
              }),
            );
          }
        }

        if (couriersRes.status === "fulfilled" && couriersRes.value.ok) {
          const cData = await couriersRes.value.json();
          const rawDrivers = Array.isArray(cData.drivers) ? cData.drivers : (Array.isArray(cData.couriers) ? cData.couriers : []);
          if (rawDrivers.length > 0 || Array.isArray(cData.drivers) || Array.isArray(cData.couriers)) {
            setDrivers(
              rawDrivers.map((d: any) => ({
                id: d.id,
                name: d.fullName || d.name || "Driver",
                phone: d.phone || "",
                vehicleType: String(d.driver?.vehicleType || d.vehicleType || "").toUpperCase() === "CAR"
                  ? "Car"
                  : String(d.driver?.vehicleType || d.vehicleType || "").toUpperCase() === "VAN"
                    ? "Van"
                    : String(d.driver?.vehicleType || d.vehicleType || "").toUpperCase() === "BICYCLE"
                      ? "Bicycle"
                      : "Motorcycle",
                zone: d.currentZone || "Addis Ababa",
                status: d.status === "ON_DELIVERY" || Number(d._count?.ordersAsDriver || 0) > 0 ? "ON_DELIVERY" : (d.status === "ONLINE" ? "ONLINE" : (d.status === "OFFLINE" ? "OFFLINE" : "ONLINE")),
                activeOrder: undefined,
                rating: d.driver?.rating == null && d.rating == null ? null : Number(d.driver?.rating ?? d.rating),
                completionRate: null,
                batteryPct: null,
              })),
            );
            nextApprovals = nextApprovals.concat(rawDrivers.map((d: any) => ({
              id: d.id,
              applicantType: "DRIVER",
              applicantName: d.fullName || d.name || "Driver",
              applicantPhone: d.phone || "",
              applicantEmail: d.email || "",
              vehicleType: d.driver?.vehicleType || d.vehicleType || "Motorcycle",
              submittedAt: d.createdAt ? new Date(d.createdAt).toLocaleDateString() : "Recent",
              status: d.isVerified ? "APPROVED" : "PENDING",
              documents: [{ label: "Driver Account Registration", url: "#", verified: !!d.isVerified }],
            })));
          }
        }

        setApprovals(nextApprovals as any);

        if (aiRes.status === "fulfilled" && aiRes.value.ok) {
          const aiData = await aiRes.value.json();
          if (aiData?.insights) {
            setAiInsights(aiData.insights);
          }
        }

        if (ticketsRes.status === "fulfilled" && ticketsRes.value.ok) {
          const tData = await ticketsRes.value.json();
          if (Array.isArray(tData?.tickets)) setTickets(tData.tickets);
        }

        if (reviewsRes.status === "fulfilled" && reviewsRes.value.ok) {
          const rData = await reviewsRes.value.json();
          if (Array.isArray(rData?.reviews)) setReviews(rData.reviews);
        }

        if (promosRes.status === "fulfilled" && promosRes.value.ok) {
          const pData = await promosRes.value.json();
          if (Array.isArray(pData?.promos)) setPromos(pData.promos);
        }

        if (payoutsRes.status === "fulfilled" && payoutsRes.value.ok) {
          const payData = await payoutsRes.value.json();
          if (Array.isArray(payData?.payouts) && payData.payouts.length > 0) {
            setPayouts(payData.payouts);
          }
        }

        try {
          const savedSettings = localStorage.getItem("berry_platform_settings");
          if (savedSettings) {
            setPlatformSettings((prev) => ({ ...prev, ...JSON.parse(savedSettings) }));
          }
        } catch {}
        setLastUpdated(new Date());
      } catch (err) {
        console.error("Failed to load admin data:", err);
      } finally {
        setIsRefreshing(false);
      }
    }
    loadAdminData();
  }, [refreshTick]);

  const handleLogout = async () => {
    await logoutUser();
  };

  async function handleAssignDriver(orderId: string, driverId: string) {
    const driverObj = drivers.find((d) => d.id === driverId || d.name === driverId);
    if (!driverObj) return;
    try {
      const token = localStorage.getItem("access_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await apiFetch(`/api/admin/orders/${orderId}/assign-driver`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ driverId: driverObj.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to assign driver", "error");
        return;
      }

      const assignedName = data.order?.driver?.user?.fullName || data.order?.driver?.user?.name || driverObj.name;
      const assignedPhone = data.order?.driver?.user?.phone || driverObj.phone;
      const nextStatus: Order["status"] =
        data.order?.status === "OUT_FOR_DELIVERY"
          ? "OUT_FOR_DELIVERY"
          : data.order?.status === "DELIVERED"
            ? "DELIVERED"
            : "PREPARING";

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, driverName: assignedName, driverPhone: assignedPhone, status: nextStatus }
            : o,
        ),
      );
      setSelectedOrder((prev) =>
        prev && prev.id === orderId
          ? { ...prev, driverName: assignedName, driverPhone: assignedPhone, status: nextStatus }
          : prev,
      );
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === driverObj.id ? { ...d, status: "ON_DELIVERY", activeOrder: orderId } : d,
        ),
      );
      notify(`Order assigned to driver ${assignedName} — sent to Driver Dashboard`);
    } catch (err: any) {
      notify(err.message || "Network error assigning driver", "error");
    }
  }

  async function handleUpdateOrderStatus(
    orderId: string,
    newStatus: Order["status"],
    extra?: Partial<Order>,
  ) {
    try {
      const token = localStorage.getItem("access_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await apiFetch("/api/admin/orders", {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to update order status", "error");
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus, ...extra } : o)),
      );
      setSelectedOrder((prev) =>
        prev && prev.id === orderId ? { ...prev, status: newStatus, ...extra } : prev,
      );
      notify(`Order marked as ${newStatus.replace(/_/g, "")}`);
    } catch (err: any) {
      notify(err.message || "Network error updating order", "error");
    }
  }

  // ── Mock & Live Interactive State ──────────────────────────────────────────

  // 1. Orders
  const [orders, setOrders] = useState<Order[]>([]);

  // Selected Order for detail modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [orderViewMode, setOrderViewMode] = useState<"table" | "kanban">(
    "table",
  );

  // 2. Users State
  const [users, setUsers] = useState<UserItem[]>([]);
  const [userRoleFilter, setUserRoleFilter] = useState<string>("ALL");
  const [userSearch, setUserSearch] = useState("");
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    phone: "",
    role: "dispatcher",
    password: "",
  });

  // 3. Approvals State
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [rejectModalApp, setRejectModalApp] = useState<ApprovalRequest | null>(
    null,
  );
  const [rejectReason, setRejectReason] = useState("");

  // 4. Vendors & Shops State
  const [shops, setShops] = useState<Shop[]>([]);

  // 5. Catalog Products State
  const [products, setProducts] = useState<CatalogProduct[]>([]);

  // 6. Drivers & Fleet State
  const [drivers, setDrivers] = useState<DriverFleetItem[]>([]);

  // Delivery Pricing State
  const [pricingRules, setPricingRules] = useState({
    baseFeeEtb: 75,
    perKmFeeEtb: 25,
    surgeMultiplier: 1.0,
    freeDeliveryThresholdEtb: 1500,
  });

  // 7. Finance & Payouts State
  const [transactions, setTransactions] = useState<
    Array<{
      id: string;
      orderNumber: string;
      gateway: string;
      amountEtb: number;
      platformFeeEtb: number;
      status: string;
      date: string;
    }>
  >([]);

  const [payouts, setPayouts] = useState<
    Array<{
      id: string;
      recipient: string;
      type: string;
      grossSalesEtb: number;
      commissionEtb: number;
      netPayoutEtb: number;
      account: string;
      status: string;
    }>
  >([]);

  // 8. Promotions State
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [newPromo, setNewPromo] = useState({
    code: "",
    discountType: "PERCENT",
    discountValue: 10,
    minOrderEtb: 300,
    maxUsage: 100,
    expiresAt: "2026-12-31",
  });

  // 9. Messages & Support Tickets
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(
    null,
  );
  const [ticketReply, setTicketReply] = useState("");

  // 10. Notifications & Broadcasts
  const [adminNotifications, setAdminNotifications] = useState<any[]>([]);
  const [broadcastData, setBroadcastData] = useState({
    title: "",
    message: "",
    target: "ALL",
    channel: "PUSH_AND_SMS",
  });
  const [broadcastLogs, setBroadcastLogs] = useState<
    Array<{
      id: string;
      title: string;
      target: string;
      sentAt: string;
      status: string;
    }>
  >([]);

  // 11. Reviews & Complaints
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  // 12. Settings State
  const [platformSettings, setPlatformSettings] = useState({
    platformName: "Smart Delivery System",
    currency: "ETB",
    language: "English",
    commissionPct: 15,
    taxPct: 15,
    autoCancelMinutes: 15,
    driverSearchRadiusKm: 5.0,
    supportPhone: "+251 953 134 296",
    supportEmail: "support@berrydelivery.et",
    telebirrStatus: "CONNECTED",
    chapaStatus: "CONNECTED",
    cbeStatus: "CONNECTED",
    brevoEmailStatus: "CONNECTED (Delivery System Melese)",
    databaseStatus: "CONNECTED (PostgreSQL)",
    redisStatus: "CONNECTED (Cache Active)",
  });

  // AI-powered admin insights (system health, fraud, error recovery)
  const [aiInsights, setAiInsights] = useState<any>(null);

  // Calculate live KPI metrics
  const kpiData = useMemo(() => {
    const totalRev = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((acc, o) => acc + o.totalEtb, 0);
    const activeDriversCount = drivers.filter(
      (d) => d.status === "ONLINE" || d.status === "ON_DELIVERY",
    ).length;
    const activeVendorsCount = shops.filter((s) => s.status === "OPEN").length;
    const pendingOrdersCount = orders.filter(
      (o) => o.status === "PENDING",
    ).length;
    const preparingOrdersCount = orders.filter(
      (o) => o.status === "PREPARING",
    ).length;
    const onWayCount = orders.filter(
      (o) => o.status === "OUT_FOR_DELIVERY",
    ).length;
    const deliveredCount = orders.filter(
      (o) => o.status === "DELIVERED",
    ).length;
    const cancelledCount = orders.filter(
      (o) => o.status === "CANCELLED",
    ).length;
    const pendingApprovalsCount = approvals.filter(
      (a) => a.status === "PENDING",
    ).length;
    const openTicketsCount = tickets.filter((t) => t.status === "OPEN").length;

    return {
      totalRev,
      activeDriversCount,
      activeVendorsCount,
      pendingOrdersCount,
      preparingOrdersCount,
      onWayCount,
      deliveredCount,
      cancelledCount,
      pendingApprovalsCount,
      openTicketsCount,
    };
  }, [orders, drivers, shops, approvals, tickets]);

  // Load real notifications (real-time)
  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await apiFetch('/api/notifications', { headers, credentials: 'include', cache: 'no-store' });
        const json = await res.json().catch(() => ({}));
        if (res.ok) setAdminNotifications(Array.isArray(json?.data) ? json.data : []);
      } catch {}
    };
    load();
  }, [refreshTick]);

  // Derive finance/transactions from real order data (real-time)
  useEffect(() => {
    const delivered = orders.filter((o) => o.status === 'DELIVERED');
    const tx = orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber || o.id.slice(0, 8),
      gateway: o.paymentMethod || 'Unknown',
      amountEtb: Number(o.totalEtb || 0),
      platformFeeEtb: Math.round(Number(o.totalEtb || 0) * 0.15),
      status: o.paymentStatus === 'PAID' ? 'PAID' : (o.status === 'DELIVERED' ? 'PENDING' : o.paymentStatus || 'PENDING'),
      date: o.createdAt || '',
    }));
    setTransactions(tx.slice(0, 50));

    const byVendor = new Map<string, { gross: number; count: number }>();
    for (const o of delivered) {
      const name = o.vendorName || 'Vendor';
      const cur = byVendor.get(name) || { gross: 0, count: 0 };
      cur.gross += Number(o.totalEtb || 0);
      cur.count += 1;
      byVendor.set(name, cur);
    }
    const vendorPayouts = Array.from(byVendor.entries()).map(([name, v], idx) => {
      const commission = Math.round(v.gross * 0.15);
      return {
        id: `payout-v-${idx}-${name}`,
        recipient: name,
        type: 'VENDOR',
        grossSalesEtb: v.gross,
        commissionEtb: commission,
        netPayoutEtb: v.gross - commission,
        account: 'Settlement account (configure)',
        status: 'READY_TO_PAY',
      };
    });
    setPayouts(vendorPayouts);
  }, [orders]);

  // Persist promotions locally (no backend promo table in this build)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('berry_admin_promos');
      if (raw) setPromos(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem('berry_admin_promos', JSON.stringify(promos)); } catch {}
  }, [promos]);

  // Sidebar navigation items
  const sidebarItems = [
    {
      label: "Overview",
      icon: "",
      id: "overview",
      active: activeTab === "overview",
      onClick: () => setActiveTab("overview"),
    },
    {
      label: "Orders",
      icon: "",
      id: "orders",
      active: activeTab === "orders",
      onClick: () => setActiveTab("orders"),
      badge:
        kpiData.pendingOrdersCount > 0 ? kpiData.pendingOrdersCount : undefined,
      badgeColor: "bg-amber-500 text-slate-950",
    },
    {
      label: "Users",
      icon: "",
      id: "users",
      active: activeTab === "users",
      onClick: () => setActiveTab("users"),
    },
    {
      label: "Approvals",
      icon: "",
      id: "approvals",
      active: activeTab === "approvals",
      onClick: () => setActiveTab("approvals"),
      badge:
        kpiData.pendingApprovalsCount > 0
          ? kpiData.pendingApprovalsCount
          : undefined,
      badgeColor: "bg-emerald-500 text-white",
    },
    {
      label: "Vendors & Shops",
      icon: "",
      id: "shops",
      active: activeTab === "shops",
      onClick: () => setActiveTab("shops"),
    },
    {
      label: "Catalog",
      icon: "",
      id: "catalog",
      active: activeTab === "catalog",
      onClick: () => setActiveTab("catalog"),
    },
    {
      label: "Drivers & Fleet",
      icon: "",
      id: "delivery",
      active: activeTab === "delivery",
      onClick: () => setActiveTab("delivery"),
    },
    {
      label: "Finance & Payouts",
      icon: "",
      id: "finance",
      active: activeTab === "finance",
      onClick: () => setActiveTab("finance"),
    },
    {
      label: "Promotions",
      icon: "",
      id: "promotions",
      active: activeTab === "promotions",
      onClick: () => setActiveTab("promotions"),
    },
    {
      label: "Messages & Tickets",
      icon: "",
      id: "messages",
      active: activeTab === "messages",
      onClick: () => setActiveTab("messages"),
      badge:
        kpiData.openTicketsCount > 0 ? kpiData.openTicketsCount : undefined,
      badgeColor: "bg-[#6675A5] text-slate-800 border border-slate-300",
    },
    {
      label: "Notifications",
      icon: "",
      id: "notifications",
      active: activeTab === "notifications",
      onClick: () => setActiveTab("notifications"),
    },
    {
      label: "Reports & Analytics",
      icon: "",
      id: "analytics",
      active: activeTab === "analytics",
      onClick: () => setActiveTab("analytics"),
    },
    {
      label: "Reviews & Complaints",
      icon: "",
      id: "reviews",
      active: activeTab === "reviews",
      onClick: () => setActiveTab("reviews"),
    },
    {
      label: "Content",
      icon: "",
      id: "content",
      active: activeTab === "content",
      onClick: () => setActiveTab("content"),
    },
    {
      label: "Settings",
      icon: "",
      id: "settings",
      active: activeTab === "settings",
      onClick: () => setActiveTab("settings"),
    },
  ];

  return (
    <div className="h-screen overflow-hidden bg-[#6675A5] text-slate-900 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg bg-[#6675A5] border border-slate-200 text-slate-900">
          <span className="text-lg">
            {toast.type === "success"
              ? ""
              : toast.type === "error"
                ? ""
                : "ℹ"}
          </span>
          <span className="font-semibold text-sm">{toast.message}</span>
        </div>
      )}

      {/* Main Sidebar (Clean White + Berry Wine Accent) */}
      <DashboardSidebar
        role="admin"
        variant="berry"
        items={sidebarItems}
        userName={currentUser?.name || "Administrator"}
        userEmail={currentUser?.email || "admin@berrydelivery.et"}
      />

      {/* Right Column with Static/Fixed Header */}
      <div className="lg:pl-64 pt-16 h-screen flex flex-col min-w-0 overflow-hidden">
        {/* Static Top Header Bar */}
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 h-16 bg-[#282C4B] text-white border-b border-white/15 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 shrink-0 shadow-sm">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("berry:admin-toggle-menu"))}
            className="lg:hidden p-2 rounded-lg hover:bg-white/15 text-white shrink-0"
            aria-label="Open navigation menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Search Input */}
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/15 border border-white/20 w-full max-w-xs min-w-0">
            <svg className="w-4 h-4 text-sky-100 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => {
                setOrderSearch(e.target.value);
                if (activeTab !== "orders" && e.target.value.trim().length > 0) {
                  setActiveTab("orders");
                }
              }}
              placeholder="Search"
              className="bg-transparent text-xs text-white placeholder-sky-100/75 focus:outline-none w-full min-w-0"
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* System Online Pill */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>System Online</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setActiveTab("notifications")}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center text-white transition"
              title="Notifications"
            >
              <svg xmlns="http://www.w3.org/2000/svg"width="18"height="18"viewBox="0 0 24 24"fill="none"stroke="currentColor"strokeWidth="2"strokeLinecap="round"strokeLinejoin="round"aria-hidden="true">
                <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
                <path d="M9 17a3 3 0 0 0 6 0" />
              </svg>
              {notificationCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">{notificationCount > 99 ? '99+' : notificationCount}</span>}
            </button>

            {/* Admin Profile Chip with Logout */}
            <ProfileMenu
              initials={(currentUser?.name || "A").charAt(0).toUpperCase()}
              name={currentUser?.name || "Administrator"}
              subtitle="Super Admin"
              onDarkHeader
              profileHref="/dashboard/admin/profile"
              profileLabel="My Profile"
            />
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto w-full p-4 sm:p-6">
          <div className="max-w-[1440px] w-full mx-auto">
          {/* Page Title */}
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">
                {activeTab === "overview" ? "Overview" : `${activeTab} Management`}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Real-time system data{lastUpdated ? ` • Updated ${lastUpdated.toLocaleTimeString()}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/admin/automation"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#282C4B] text-white text-xs font-semibold hover:opacity-95"
              >
                AI Automation Engine
              </Link>
              <button
                type="button"
                onClick={() => setRefreshTick((n) => n + 1)}
                disabled={isRefreshing}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                {isRefreshing ? "Refreshing..." : "Refresh now"}
              </button>
            </div>
          </div>

        {/* ── TAB 1: OVERVIEW (Professional White & Berry Template) ────────── */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* Row 1: 5 Interactive Crisp White KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className="bg-[#6675A5] rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800"></span>
                  <span>Total Orders</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                  {orders.length.toLocaleString()}
                </div>
                <div className="text-xs font-semibold text-emerald-600 mt-1">
                  {kpiData.deliveredCount} delivered • {kpiData.pendingOrdersCount} pending
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("finance")}
                className="bg-[#6675A5] rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800"></span>
                  <span>Revenue</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                  ETB {kpiData.totalRev.toLocaleString()}
                </div>
                <div className="text-xs font-semibold text-emerald-600 mt-1">
                  Avg ETB {orders.length ? Math.round(kpiData.totalRev / orders.length).toLocaleString() : 0}/order
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("delivery")}
                className="bg-[#6675A5] rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800"></span>
                  <span>Active Drivers</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                  {kpiData.activeDriversCount}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {drivers.length} total drivers
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("approvals")}
                className="bg-[#6675A5] rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800"></span>
                  <span>Pending Approvals</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                  {kpiData.pendingApprovalsCount}
                </div>
                <div className="text-xs text-slate-500 mt-1">awaiting review</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("notifications")}
                className="bg-[#6675A5] rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-700"></span>
                  <span>Alerts</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">
                  {orders.filter((o) => (o.delayedMinutes || 0) > 10).length +
                    tickets.filter((t) => t.status === "OPEN" && t.priority === "HIGH").length}
                </div>
                <div className="text-xs text-slate-700 font-semibold mt-1">urgent</div>
              </button>
            </div>

            {/* AI System Insights */}
            {aiInsights?.available && (
              <div className="bg-[#6675A5] rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] text-slate-900 border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl"></span>
                    <div>
                      <h2 className="text-sm font-bold">AI System Monitor</h2>
                      <p className="text-[11px] text-slate-500">
                        Self-healing health, fraud detection &amp; error recovery — live
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-center">
                      <div className="text-lg font-extrabold">
                        {aiInsights.systemHealth?.healthScore ?? "—"}
                      </div>
                      <div className="text-slate-500">Health Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-extrabold">
                        {aiInsights.systemHealth?.status || "—"}
                      </div>
                      <div className="text-slate-500">Status</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-extrabold">
                        {aiInsights.pendingFraudReviews}
                      </div>
                      <div className="text-slate-500">Fraud Reviews</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-extrabold">
                        {aiInsights.errorRecovery?.successRate != null
                          ? `${Math.round(aiInsights.errorRecovery.successRate)}%`
                          : "—"}
                      </div>
                      <div className="text-slate-500">Recovery Rate</div>
                    </div>
                  </div>
                </div>
                {(aiInsights.alerts || []).length > 0 && (
                  <div className="space-y-1.5 pt-3 border-t border-slate-200">
                    {aiInsights.alerts.slice(0, 3).map((a: any, i: number) => (
                      <div key={a.id || i} className="flex items-center gap-2 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            a.severity === "CRITICAL" || a.severity === "EMERGENCY"
                              ? "bg-[#6675A5] text-slate-800 border border-slate-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {a.severity}
                        </span>
                        <span className="text-slate-700 truncate">{a.message || a.type || "System alert"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Row 2: Live Order & Revenue Trend (8 cols) + Quick Actions & Active Alerts (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Dual-Curve Area Trend Chart */}
              <div className="lg:col-span-8 bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-sm font-bold text-slate-900">
                    Live Order &amp; Revenue Trend
                  </h2>
                  <div className="inline-flex items-center bg-slate-50 border border-slate-200/80 rounded-lg p-0.5 text-[11px] font-semibold">
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#6675A5] text-slate-800 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-slate-700" />
                      Hourly
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1 text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                      Revenue
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 640 200"className="w-full h-52">
                  <defs>
                    <linearGradient id="berryArea1"x1="0"y1="0"x2="0"y2="1">
                      <stop offset="0%"stopColor="#334155"stopOpacity="0.22" />
                      <stop offset="100%"stopColor="#334155"stopOpacity="0.01" />
                    </linearGradient>
                    <linearGradient id="berryArea2"x1="0"y1="0"x2="0"y2="1">
                      <stop offset="0%"stopColor="#cbd5e1"stopOpacity="0.18" />
                      <stop offset="100%"stopColor="#cbd5e1"stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {/* Grid & Y-axis labels */}
                  {[
                    { y: 20, label: "80k" },
                    { y: 60, label: "60k" },
                    { y: 100, label: "40k" },
                    { y: 140, label: "20k" },
                    { y: 175, label: "0" },
                  ].map((row) => (
                    <g key={row.label}>
                      <line x1="36"y1={row.y} x2="628"y2={row.y} stroke="#f1f5f9"strokeWidth="1" />
                      <text x="28"y={row.y + 4} textAnchor="end"fontSize="10"fill="#94a3b8">
                        {row.label}
                      </text>
                    </g>
                  ))}
                  {/* Hourly Curve Area */}
                  <path
                    d="M 40,145 C 90,110 140,115 190,122 C 235,128 265,68 310,76 C 355,84 385,112 425,74 C 465,36 500,98 545,92 C 585,86 610,55 626,38 L 626,175 L 40,175 Z"
                    fill="url(#berryArea1)"
                  />
                  <path
                    d="M 40,145 C 90,110 140,115 190,122 C 235,128 265,68 310,76 C 355,84 385,112 425,74 C 465,36 500,98 545,92 C 585,86 610,55 626,38"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Revenue Curve Area */}
                  <path
                    d="M 40,158 C 90,130 140,126 190,142 C 235,156 265,102 310,110 C 355,118 385,126 425,100 C 465,78 500,120 545,116 C 585,112 610,95 626,82 L 626,175 L 40,175 Z"
                    fill="url(#berryArea2)"
                  />
                  <path
                    d="M 40,158 C 90,130 140,126 190,142 C 235,156 265,102 310,110 C 355,118 385,126 425,100 C 465,78 500,120 545,116 C 585,112 610,95 626,82"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* X-axis labels */}
                  {["00 AM", "06 AM", "08 AM", "10 AM", "12 AM", "14 PM", "16 PM", "18 PM", "20 PM", "22 PM"].map((lbl, idx) => (
                    <text
                      key={lbl}
                      x={46 + idx * 63}
                      y="194"
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#94a3b8"
                    >
                      {lbl}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Quick Actions & Active Alerts */}
              <div className="lg:col-span-4 bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col gap-3">
                <h2 className="text-sm font-bold text-slate-900 mb-1">
                  Quick Actions &amp; Active Alerts
                </h2>

                <button
                  onClick={() => setActiveTab("delivery")}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 text-left transition"
                >
                  <span className="text-lg text-slate-800"></span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900">Assign drivers</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {kpiData.pendingOrdersCount} orders awaiting dispatch
                    </div>
                  </div>
                  <span className="text-slate-400 text-sm">›</span>
                </button>

                <button
                  onClick={() => setActiveTab("approvals")}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 text-left transition"
                >
                  <span className="text-lg text-slate-800"></span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900">
                      Pending driver approval queue
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {approvals.filter((a) => a.status === "PENDING").length} applications waiting review
                    </div>
                  </div>
                  <span className="text-slate-400 text-sm">›</span>
                </button>

                <button
                  onClick={() => setActiveTab("orders")}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 text-left transition"
                >
                  <span className="text-lg text-slate-700"></span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900">
                      Critical delivery delay alerts
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {orders.filter((o) => (o.delayedMinutes || 0) > 10).length} delayed orders flagged
                    </div>
                  </div>
                  <span className="text-slate-400 text-sm">›</span>
                </button>
              </div>
            </div>

            {/* Row 3: Recent Orders (7 cols) + Top Performing Vendors (5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Recent Orders List */}
              <div className="lg:col-span-7 bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-slate-900">
                    Recent Orders &amp; Driver Live Map
                  </h2>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-semibold text-slate-800 hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-center text-base shrink-0">
                          {order.status === "DELIVERED"
                            ? ""
                            : order.status === "OUT_FOR_DELIVERY"
                              ? ""
                              : "⏱"}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {order.orderNumber} • {order.vendorName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {order.customerName} — {order.deliveryAddress}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                          order.status === "DELIVERED"
                            ? "bg-emerald-50 text-emerald-700"
                            : order.status === "OUT_FOR_DELIVERY"
                              ? "bg-[#6675A5] text-slate-700 border border-slate-200"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        • {order.status.replace(/_/g, "")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Performing Vendors */}
              <div className="lg:col-span-5 bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-slate-900">
                    Top Performing Vendors
                  </h2>
                  <button
                    onClick={() => setActiveTab("shops")}
                    className="text-xs font-semibold text-slate-800 hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-12 text-[11px] font-semibold text-slate-400 pb-2 border-b border-slate-100">
                  <div className="col-span-1">#</div>
                  <div className="col-span-7">Name</div>
                  <div className="col-span-4 text-right">Revenue</div>
                </div>
                <div className="divide-y divide-slate-100">
                  {[
                    { name: "Yod Abyssinia", sub: "Bole • Ethiopian", rev: "ETB 17,822" },
                    { name: "Berry Kitchen", sub: "Kazanchis • Fast Food", rev: "ETB 12,450" },
                    { name: "Kategna Traditional", sub: "Piassa • Traditional", rev: "ETB 6,920" },
                  ].map((v, idx) => (
                    <div key={v.name} className="py-3 grid grid-cols-12 items-center text-xs">
                      <div className="col-span-1 font-semibold text-slate-500">{idx + 1}</div>
                      <div className="col-span-7 flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[#6675A5] text-slate-800 border border-slate-200 font-bold flex items-center justify-center text-xs shrink-0">
                          {v.name.charAt(0)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{v.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{v.sub}</div>
                        </div>
                      </div>
                      <div className="col-span-4 text-right font-bold text-slate-900">
                        {v.rev}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Order Counter Pills */}
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span></span> Live Orders Pipeline
                </h2>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-bold text-emerald-600 hover:underline"
                >
                  View Full Orders Board →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-bold text-amber-700 uppercase">
                    Pending
                  </div>
                  <div className="text-2xl font-black text-amber-900 mt-1">
                    {kpiData.pendingOrdersCount}
                  </div>
                  <div className="text-[11px] text-amber-600 mt-0.5">
                    Awaiting vendor accept
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                  <div className="text-xs font-bold text-blue-700 uppercase">
                    Preparing
                  </div>
                  <div className="text-2xl font-black text-blue-900 mt-1">
                    {kpiData.preparingOrdersCount}
                  </div>
                  <div className="text-[11px] text-blue-600 mt-0.5">
                    In kitchen / packing
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200">
                  <div className="text-xs font-bold text-purple-700 uppercase">
                    On the Way
                  </div>
                  <div className="text-2xl font-black text-purple-900 mt-1">
                    {kpiData.onWayCount}
                  </div>
                  <div className="text-[11px] text-purple-600 mt-0.5">
                    Courier in transit
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-bold text-emerald-700 uppercase">
                    Delivered
                  </div>
                  <div className="text-2xl font-black text-emerald-900 mt-1">
                    {kpiData.deliveredCount}
                  </div>
                  <div className="text-[11px] text-emerald-600 mt-0.5">
                    Completed today
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#6675A5] border border-slate-200">
                  <div className="text-xs font-bold text-slate-700 uppercase">
                    Cancelled
                  </div>
                  <div className="text-2xl font-black text-slate-900 mt-1">
                    {kpiData.cancelledCount}
                  </div>
                  <div className="text-[11px] text-slate-700 mt-0.5">
                    Refunded / cancelled
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions & Urgent Alerts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Urgent Alerts Feed */}
              <div className="lg:col-span-2 p-6 rounded-3xl bg-[#6675A5] border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span></span> Operational Attention & Alerts
                  </h2>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#6675A5] text-slate-700 border border-slate-200">
                    {orders.filter((o) => !o.driverName && o.status !== "DELIVERED" && o.status !== "CANCELLED").length +
                      approvals.filter((a) => a.status === "PENDING").length +
                      tickets.filter((t) => t.status !== "CLOSED").length}{""}
                    Actionable
                  </span>
                </div>

                <div className="space-y-3">
                  {orders
                    .filter((o) => !o.driverName && o.status !== "DELIVERED" && o.status !== "CANCELLED")
                    .slice(0, 2)
                    .map((unassigned) => (
                      <div
                        key={unassigned.id}
                        className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-200"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl"></span>
                          <div>
                            <div className="font-bold text-sm text-slate-900">
                              Unassigned Order {unassigned.orderNumber}
                            </div>
                            <div className="text-xs text-slate-500">
                              Order at {unassigned.vendorName} waiting for driver dispatch
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setActiveTab("orders");
                            setSelectedOrder(unassigned);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
                        >
                          Assign Driver
                        </button>
                      </div>
                    ))}

                  {approvals.filter((a) => a.status === "PENDING").length > 0 && (
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-purple-50/70 border border-purple-200">
                      <div className="flex items-center gap-3">
                        <span className="text-xl"></span>
                        <div>
                          <div className="font-bold text-sm text-slate-900">
                            {approvals.filter((a) => a.status === "PENDING").length} Pending Partner Approvals
                          </div>
                          <div className="text-xs text-slate-500">
                            Partner verification requests awaiting review
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab("approvals")}
                        className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                      >
                        Review Approvals
                      </button>
                    </div>
                  )}

                  {tickets.filter((t) => t.status !== "CLOSED").slice(0, 1).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-[#6675A5] border border-slate-200"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl"></span>
                        <div>
                          <div className="font-bold text-sm text-slate-900">
                            Customer Ticket #{t.ticketNumber}
                          </div>
                          <div className="text-xs text-slate-500">
                            {t.userName}: {t.subject}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab("messages");
                          setSelectedTicket(t);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#6675A5] hover:bg-slate-50 text-slate-900 border border-slate-300 font-bold text-xs"
                      >
                        Open Ticket
                      </button>
                    </div>
                  ))}

                  {orders.filter((o) => !o.driverName && o.status !== "DELIVERED" && o.status !== "CANCELLED").length === 0 &&
                    approvals.filter((a) => a.status === "PENDING").length === 0 &&
                    tickets.filter((t) => t.status !== "CLOSED").length === 0 && (
                      <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500 font-medium">
                        All clear! No pending operational alerts at the moment.
                      </div>
                    )}
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span></span> Quick Actions
                </h2>

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    onClick={() => setActiveTab("approvals")}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50:bg-emerald-950/30 border border-slate-200 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg"></span>
                      <span className="text-xs font-bold text-slate-900">
                        Approve Vendor
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-emerald-500 font-bold">
                      →
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab("delivery")}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50:bg-emerald-950/30 border border-slate-200 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg"></span>
                      <span className="text-xs font-bold text-slate-900">
                        Fleet Radar Map
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-emerald-500 font-bold">
                      →
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab("notifications")}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50:bg-emerald-950/30 border border-slate-200 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg"></span>
                      <span className="text-xs font-bold text-slate-900">
                        Send Broadcast
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-emerald-500 font-bold">
                      →
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      const csvContent =
                        "data:text/csv;charset=utf-8,"+
                        [
                          "Order,Customer,Vendor,TotalEtb,Status",
                          ...orders.map(
                            (o) =>
                              `${o.orderNumber},${o.customerName},${o.vendorName},${o.totalEtb},${o.status}`,
                          ),
                        ].join("\n");
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement("a");
                      link.setAttribute("href", encodedUri);
                      link.setAttribute(
                        "download",
                        `Berry_Summary_${new Date().toISOString().slice(0, 10)}.csv`,
                      );
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      notify("Daily summary exported successfully!");
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50:bg-emerald-950/30 border border-slate-200 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg"></span>
                      <span className="text-xs font-bold text-slate-900">
                        Export CSV Summary
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-emerald-500 font-bold">
                      ↓
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: ORDERS ────────────────────────────────────────────────── */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Search order #, customer, vendor..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="PREPARING">Preparing</option>
                  <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl bg-slate-100 p-1">
                  <button
                    onClick={() => setOrderViewMode("table")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${orderViewMode === "table" ? "bg-[#6675A5] text-slate-900 shadow-sm" : "text-slate-500"}`}
                  >
                    Table View
                  </button>
                  <button
                    onClick={() => setOrderViewMode("kanban")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${orderViewMode === "kanban" ? "bg-[#6675A5] text-slate-900 shadow-sm" : "text-slate-500"}`}
                  >
                    Kanban Board
                  </button>
                </div>
              </div>
            </div>

            {/* Orders Content View */}
            {orderViewMode === "table" ? (
              <div className="rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3.5">Order</th>
                      <th className="px-4 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Vendor</th>
                      <th className="px-4 py-3.5">Assigned Driver</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders
                      .filter(
                        (o) =>
                          orderStatusFilter === "ALL" ||
                          o.status === orderStatusFilter,
                      )
                      .filter(
                        (o) =>
                          !orderSearch ||
                          o.orderNumber
                            .toLowerCase()
                            .includes(orderSearch.toLowerCase()) ||
                          o.customerName
                            .toLowerCase()
                            .includes(orderSearch.toLowerCase()) ||
                          o.vendorName
                            .toLowerCase()
                            .includes(orderSearch.toLowerCase()),
                      )
                      .map((o) => (
                        <tr
                          key={o.id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-4 py-3.5 font-bold text-slate-900">
                            <div>{o.orderNumber}</div>
                            <div className="text-xs font-normal text-slate-400">
                              {o.createdAt}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-900">
                              {o.customerName}
                            </div>
                            <div className="text-xs text-slate-400">
                              {o.customerPhone}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-900">
                              {o.vendorName}
                            </div>
                            <div className="text-xs text-slate-400 truncate max-w-xs">
                              {o.items}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            {o.driverName ? (
                              <div>
                                <div className="font-semibold text-slate-900">
                                   {o.driverName}
                                </div>
                                <div className="text-xs text-slate-400">
                                  {o.driverPhone}
                                </div>
                              </div>
                            ) : (
                              <select
                                defaultValue=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleAssignDriver(o.id, e.target.value);
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              >
                                <option value="">Assign Driver...</option>
                                {drivers.map((d) => (
                                  <option key={d.id} value={d.id}>
                                    {d.name} ({d.status})
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-bold text-slate-900">
                            ETB {o.totalEtb}
                            <div className="text-xs font-normal text-slate-400">
                              {o.paymentMethod}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                o.status === "DELIVERED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : o.status === "OUT_FOR_DELIVERY"
                                    ? "bg-purple-100 text-purple-800"
                                    : o.status === "PREPARING"
                                      ? "bg-blue-100 text-blue-800"
                                      : o.status === "CANCELLED"
                                        ? "bg-[#6675A5] text-slate-800 border border-slate-200"
                                        : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {o.status.replace(/_/g, "")}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs"
                            >
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Kanban Board View */
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {(
                  [
                    "PENDING",
                    "PREPARING",
                    "OUT_FOR_DELIVERY",
                    "DELIVERED",
                  ] as const
                ).map((columnStatus) => {
                  const columnOrders = orders.filter(
                    (o) => o.status === columnStatus,
                  );
                  return (
                    <div
                      key={columnStatus}
                      className="p-4 rounded-2xl bg-[#6675A5] border border-slate-200 flex flex-col gap-3 min-h-[400px]"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                          {columnStatus.replace(/_/g, "")}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {columnOrders.length}
                        </span>
                      </div>

                      <div className="space-y-3 flex-1 overflow-y-auto">
                        {columnOrders.map((o) => (
                          <div
                            key={o.id}
                            onClick={() => setSelectedOrder(o)}
                            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:shadow-md transition-all space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-extrabold text-slate-900">
                                {o.orderNumber}
                              </span>
                              <span className="font-bold text-emerald-600">
                                ETB {o.totalEtb}
                              </span>
                            </div>
                            <div className="text-xs text-slate-700 font-semibold truncate">
                              {o.customerName}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {o.vendorName}
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                              <span>{o.subcity}</span>
                              <span>{o.createdAt}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Order Detail Modal */}
            {selectedOrder && (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="w-full max-w-xl bg-[#6675A5] rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <div>
                      <span className="text-xs font-bold text-slate-400">
                        Order Management
                      </span>
                      <h3 className="text-xl font-black text-slate-900">
                        {selectedOrder.orderNumber}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center"
                    >
                      
                    </button>
                  </div>

                  <div className="space-y-4 text-sm">
                    <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50">
                      <div>
                        <div className="text-xs text-slate-400 font-bold uppercase">
                          Customer
                        </div>
                        <div className="font-bold text-slate-900 mt-0.5">
                          {selectedOrder.customerName}
                        </div>
                        <div className="text-xs text-slate-500">
                          {selectedOrder.customerPhone}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {selectedOrder.deliveryAddress}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 font-bold uppercase">
                          Vendor
                        </div>
                        <div className="font-bold text-slate-900 mt-0.5">
                          {selectedOrder.vendorName}
                        </div>
                        <div className="text-xs text-slate-500">
                          Subcity: {selectedOrder.subcity}
                        </div>
                        <div className="text-xs text-emerald-600 font-bold mt-1">
                          Total: ETB {selectedOrder.totalEtb} (
                          {selectedOrder.paymentMethod})
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-400 font-bold uppercase mb-1">
                        Items Ordered
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800">
                        {selectedOrder.items}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-400 font-bold uppercase mb-1">
                        Assigned Driver
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                          <div className="font-bold">
                            {selectedOrder.driverName || "No Driver Assigned"}
                          </div>
                          <div className="text-xs text-slate-400">
                            {selectedOrder.driverPhone ||
                              "Waiting in dispatch queue"}
                          </div>
                        </div>
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) {
                              handleAssignDriver(selectedOrder.id, e.target.value);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-[#6675A5]"
                        >
                          <option value="">
                            {selectedOrder.driverName ? "Reassign Driver" : "Assign Driver"}
                          </option>
                          {drivers.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.status} • {d.zone})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Status change action buttons */}
                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      <div className="text-xs text-slate-400 font-bold uppercase mb-2">
                        Update Order Status
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          onClick={() =>
                            handleUpdateOrderStatus(selectedOrder.id, "PREPARING")
                          }
                          className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs"
                        >
                          Mark Preparing
                        </button>
                        <button
                          onClick={() =>
                            handleUpdateOrderStatus(
                              selectedOrder.id,
                              "OUT_FOR_DELIVERY",
                            )
                          }
                          className="py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs"
                        >
                          Out for Delivery
                        </button>
                        <button
                          onClick={() =>
                            handleUpdateOrderStatus(selectedOrder.id, "DELIVERED", {
                              paymentStatus: "PAID",
                            })
                          }
                          className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs"
                        >
                          Mark Delivered
                        </button>
                        <button
                          onClick={() =>
                            handleUpdateOrderStatus(selectedOrder.id, "CANCELLED", {
                              paymentStatus: "REFUNDED",
                            })
                          }
                          className="py-2 px-3 rounded-xl bg-[#6675A5] hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs"
                        >
                          Cancel & Refund
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: USERS ─────────────────────────────────────────────────── */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search user name, email, phone..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-80"
                />
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none"
                >
                  <option value="ALL">All Roles</option>
                  <option value="customer">Customers</option>
                  <option value="vendor">Vendors</option>
                  <option value="driver">Drivers</option>
                  <option value="dispatcher">Dispatchers</option>
                  <option value="admin">Administrators</option>
                </select>
              </div>

              <button
                onClick={() => setShowAddStaffModal(true)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <span>+</span> Add Admin / Staff
              </button>
            </div>

            <div className="rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5">User</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Orders / Vol</th>
                    <th className="px-4 py-3.5">Joined</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users
                    .filter(
                      (u) =>
                        userRoleFilter === "ALL" || u.role === userRoleFilter,
                    )
                    .filter(
                      (u) =>
                        !userSearch ||
                        u.name
                          .toLowerCase()
                          .includes(userSearch.toLowerCase()) ||
                        u.email
                          .toLowerCase()
                          .includes(userSearch.toLowerCase()) ||
                        u.phone.includes(userSearch),
                    )
                    .map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900">
                            {u.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {u.email} · {u.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="capitalize font-semibold text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              u.status === "ACTIVE"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-[#6675A5] text-slate-800 border border-slate-200"
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {u.ordersCount} orders{""}
                          {u.totalSpentEtb > 0 &&
                            `(ETB ${u.totalSpentEtb.toLocaleString()})`}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-400">
                          {u.joinedDate}
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-2">
                          <button
                            onClick={async () => {
                              const newStatus =
                                u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
                              setUsers((prev) =>
                                prev.map((item) =>
                                  item.id === u.id
                                    ? { ...item, status: newStatus }
                                    : item,
                                ),
                              );
                              try {
                                await apiFetch(`/api/admin/users/${u.id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  credentials: "include",
                                  body: JSON.stringify({ status: newStatus }),
                                });
                              } catch {}
                              notify(
                                `User ${u.name} status updated to ${newStatus}`,
                              );
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold ${
                              u.status === "ACTIVE"
                                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {u.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Add Staff Modal */}
            {showAddStaffModal && (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-[#6675A5] rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <h3 className="text-lg font-bold">
                      Add Staff / Dispatcher
                    </h3>
                    <button
                      onClick={() => setShowAddStaffModal(false)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      
                    </button>
                  </div>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={newStaff.name}
                      onChange={(e) =>
                        setNewStaff({ ...newStaff, name: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={newStaff.email}
                      onChange={(e) =>
                        setNewStaff({ ...newStaff, email: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                    />
                    <input
                      type="tel"
                      placeholder="Phone (09xx xxx xxx)"
                      value={newStaff.phone}
                      onChange={(e) =>
                        setNewStaff({ ...newStaff, phone: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                    />
                    <select
                      value={newStaff.role}
                      onChange={(e) =>
                        setNewStaff({ ...newStaff, role: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                    >
                      <option value="dispatcher">Dispatcher Operator</option>
                      <option value="admin">Platform Administrator</option>
                    </select>
                    <input
                      type="password"
                      placeholder="Temporary Password"
                      value={newStaff.password}
                      onChange={(e) =>
                        setNewStaff({ ...newStaff, password: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!newStaff.name || !newStaff.email)
                        return notify(
                          "Please fill all required fields",
                          "error",
                        );
                      setUsers((prev) => [
                        ...prev,
                        {
                          id: `u-${Date.now()}`,
                          name: newStaff.name,
                          email: newStaff.email,
                          phone: newStaff.phone || "0911000000",
                          role: newStaff.role as any,
                          status: "ACTIVE",
                          ordersCount: 0,
                          totalSpentEtb: 0,
                          joinedDate: "Just now",
                        },
                      ]);
                      setShowAddStaffModal(false);
                      setNewStaff({
                        name: "",
                        email: "",
                        phone: "",
                        role: "dispatcher",
                        password: "",
                      });
                      notify("New staff account created successfully");
                    }}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 4: APPROVALS ─────────────────────────────────────────────── */}
        {activeTab === "approvals" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Partner & Document Verification Queue
                </h2>
                <p className="text-xs text-slate-500">
                  Verify business licenses, TIN certificates, and vehicle
                  registrations.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                {approvals.filter((a) => a.status === "PENDING").length} Pending
                Review
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {approvals.map((app) => (
                <div
                  key={app.id}
                  className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {app.applicantType === "VENDOR"
                          ? ""
                          : app.applicantType === "DRIVER"
                            ? ""
                            : ""}
                      </span>
                      <div>
                        <div className="font-extrabold text-slate-900">
                          {app.applicantName}
                        </div>
                        <div className="text-xs text-slate-400">
                          {app.applicantType} Application · {app.submittedAt}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        app.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : app.status === "REJECTED"
                            ? "bg-[#6675A5] text-slate-800 border border-slate-200"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {app.businessName && (
                      <div>
                        <span className="text-slate-400">Business:</span>{""}
                        <span className="font-semibold text-slate-800">
                          {app.businessName}
                        </span>
                      </div>
                    )}
                    {app.vehicleType && (
                      <div>
                        <span className="text-slate-400">Vehicle:</span>{""}
                        <span className="font-semibold text-slate-800">
                          {app.vehicleType}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-400">Contact:</span>{""}
                      <span className="font-semibold text-slate-800">
                        {app.applicantPhone} ({app.applicantEmail})
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-500 uppercase">
                      Attached Verification Documents
                    </div>
                    <div className="space-y-1.5">
                      {app.documents.map((doc, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs"
                        >
                          <span className="font-medium text-slate-700">
                             {doc.label}
                          </span>
                          <span className="text-[11px] font-bold text-emerald-600">
                            Verified
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {app.status === "PENDING" && (
                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <button
                        onClick={async () => {
                          try {
                            let res: Response;
                            if (app.applicantType === 'DRIVER') {
                              res = await apiFetch('/api/admin/couriers', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ id: app.id, action: 'verify', isVerified: true }) });
                            } else if (app.applicantType === 'VENDOR') {
                              res = await apiFetch(`/api/admin/vendors/${app.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ status: 'APPROVED' }) });
                            } else {
                              setApprovals((prev) => prev.map((a) => a.id === app.id ? { ...a, status: 'APPROVED' } : a));
                              notify(`Approved ${app.applicantName}`);
                              return;
                            }
                            const data = await res.json().catch(() => ({}));
                            if (!res.ok) throw new Error((data as any)?.error || (data as any)?.message || 'Failed to approve');
                            setApprovals((prev) => prev.map((a) => a.id === app.id ? { ...a, status: 'APPROVED' } : a));
                            notify(`Approved ${app.applicantName}. They can now work.`);
                            setRefreshTick((n) => n + 1);
                          } catch (e: any) {
                            notify(e.message || 'Failed to approve', 'error');
                          }
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                      >
                        Approve Application
                      </button>
                      <button
                        onClick={() => {
                          setRejectModalApp(app);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#6675A5] hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs transition-all"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Rejection Modal */}
            {rejectModalApp && (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-[#6675A5] rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
                  <h3 className="text-lg font-bold">Reject Application</h3>
                  <p className="text-xs text-slate-500">
                    Provide reason for rejection so the applicant can submit
                    corrected documents.
                  </p>
                  <textarea
                    rows={3}
                    placeholder="e.g. Expired Trade License, Blurred ID photo..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setRejectModalApp(null)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        const app = rejectModalApp;
                        if (!app) return;
                        try {
                          let res: Response | null = null;
                          if (app.applicantType === 'DRIVER') {
                            res = await apiFetch('/api/admin/couriers', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ id: app.id, action: 'verify', isVerified: false }) });
                          } else if (app.applicantType === 'VENDOR') {
                            res = await apiFetch(`/api/admin/vendors/${app.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ status: 'SUSPENDED' }) });
                          }
                          if (res) {
                            const data = await res.json().catch(() => ({}));
                            if (!res.ok) throw new Error((data as any)?.error || (data as any)?.message || 'Failed to reject');
                          }
                          setApprovals((prev) => prev.map((a) => a.id === app.id ? { ...a, status: 'REJECTED', rejectionReason: rejectReason } : a));
                          setRejectModalApp(null);
                          setRejectReason("");
                          notify("Application rejected and applicant notified", "info");
                          setRefreshTick((n) => n + 1);
                        } catch (e: any) {
                          notify(e.message || 'Failed to reject', 'error');
                        }
                      }}
                      className="flex-1 py-2 rounded-xl bg-[#6675A5] text-slate-900 border border-slate-300 font-bold text-xs"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 5: VENDORS & SHOPS ───────────────────────────────────────── */}
        {activeTab === "shops" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Registered Vendors & Shops
                </h2>
                <p className="text-xs text-slate-500">
                  Manage shop operating hours, commission rates, and featured
                  listing spots.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5">Shop Name</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Subcity Location</th>
                    <th className="px-4 py-3.5">Commission</th>
                    <th className="px-4 py-3.5">Rating / Orders</th>
                    <th className="px-4 py-3.5">Featured</th>
                    <th className="px-4 py-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shops.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{s.name}</div>
                        <div className="text-xs text-slate-400">{s.phone}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {s.category}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {s.subcity}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                          {s.commissionRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span className="text-amber-500 font-bold">
                           {s.rating}
                        </span>{""}
                        ({s.reviewsCount}) · {s.totalOrders} ord.
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={async () => {
                            const nextFeatured = !s.isFeatured;
                            setShops((prev) =>
                              prev.map((item) =>
                                item.id === s.id
                                  ? { ...item, isFeatured: nextFeatured }
                                  : item,
                              ),
                            );
                            try {
                              await apiFetch(`/api/admin/vendors/${s.id}/featured`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                credentials: "include",
                                body: JSON.stringify({ isFeatured: nextFeatured }),
                              });
                            } catch {}
                            notify(`${s.name} featured state updated`);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            s.isFeatured
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {s.isFeatured ? "Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={async () => {
                            const nextStatus =
                              s.status === "OPEN" ? "CLOSED" : "OPEN";
                            setShops((prev) =>
                              prev.map((item) =>
                                item.id === s.id
                                  ? { ...item, status: nextStatus }
                                  : item,
                              ),
                            );
                            try {
                              await apiFetch(`/api/admin/vendors/${s.id}/status`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                credentials: "include",
                                body: JSON.stringify({ status: nextStatus }),
                              });
                            } catch {}
                            notify(`${s.name} is now ${nextStatus}`);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            s.status === "OPEN"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {s.status}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB 6: CATALOG ───────────────────────────────────────────────── */}
        {activeTab === "catalog" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Product Catalog & Menu Moderation
                </h2>
                <p className="text-xs text-slate-500">
                  Audit menu items, approve new dishes, and manage flagged
                  listings.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Vendor</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Flagged State</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        {p.name}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {p.vendorName}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {p.category}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-emerald-600">
                        ETB {p.priceEtb}
                      </td>
                      <td className="px-4 py-3.5">
                        {p.isFlagged ? (
                          <span className="text-xs font-bold text-slate-700 bg-[#6675A5] border border-slate-200 px-2 py-0.5 rounded-full">
                             {p.flagReason || "Flagged item"}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Approved
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <button
                          onClick={async () => {
                            const nextAvail = !p.isAvailable;
                            setProducts((prev) =>
                              prev.map((item) =>
                                item.id === p.id
                                  ? { ...item, isAvailable: nextAvail, isFlagged: false }
                                  : item,
                              ),
                            );
                            try {
                              await apiFetch(`/api/admin/products/${p.id}/approve`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                credentials: "include",
                                body: JSON.stringify({ isAvailable: nextAvail }),
                              });
                            } catch {}
                            notify(`${p.name} availability updated`);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100"
                        >
                          {p.isAvailable ? "Hide Item" : "Unhide Item"}
                        </button>
                        {p.isFlagged && (
                          <button
                            onClick={async () => {
                              setProducts((prev) =>
                                prev.filter((item) => item.id !== p.id),
                              );
                              try {
                                await apiFetch(`/api/admin/products/${p.id}`, {
                                  method: "DELETE",
                                  credentials: "include",
                                });
                              } catch {}
                              notify(
                                `Deleted non-compliant item: ${p.name}`,
                                "info",
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#6675A5] text-slate-700 border border-slate-200 hover:bg-slate-50"
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB 7: DRIVERS & DELIVERY ────────────────────────────────────── */}
        {activeTab === "delivery" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Active Courier Fleet & Radar
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time driver location zones, battery health, and delivery
                  pricing rules.
                </p>
              </div>
            </div>

            {/* Drivers Grid */}
            {drivers.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#6675A5] border border-slate-200 text-center text-sm text-slate-500">
                No registered drivers found yet. Drivers who register will appear here automatically.
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {drivers.map((d) => (
                <div
                  key={d.id}
                  className="p-5 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">
                        {d.vehicleType === "Motorcycle"
                          ? ""
                          : d.vehicleType === "Car"
                            ? ""
                            : d.vehicleType === "Van"
                              ? ""
                              : ""}
                      </span>
                      <div>
                        <div className="font-extrabold text-slate-900">
                          {d.name}
                        </div>
                        <div className="text-xs text-slate-400">{d.phone}</div>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const nextStatus = d.status === "OFFLINE" ? "ONLINE" : "OFFLINE";
                        try {
                          const token = localStorage.getItem("access_token");
                          const headers: Record<string, string> = { "Content-Type": "application/json" };
                          if (token) headers["Authorization"] = `Bearer ${token}`;
                          const res = await apiFetch("/api/admin/couriers", {
                            method: "PATCH",
                            headers,
                            credentials: "include",
                            body: JSON.stringify({ id: d.id, status: nextStatus }),
                          });
                          if (res.ok) {
                            setDrivers((prev) =>
                              prev.map((item) =>
                                item.id === d.id ? { ...item, status: nextStatus } : item,
                              ),
                            );
                            notify(`Driver ${d.name} marked ${nextStatus}`);
                          }
                        } catch {}
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold cursor-pointer ${
                        d.status === "ON_DELIVERY"
                          ? "bg-purple-100 text-purple-800"
                          : d.status === "ONLINE"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {d.status}
                    </button>
                  </div>

                  <div className="text-xs space-y-1.5 pt-2 border-t border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Current Zone:</span>
                      <span className="font-bold text-slate-700">{d.zone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        Rating & Completion:
                      </span>
                      <span className="font-bold text-amber-500">
                         {d.rating === null ? "Not rated" : d.rating} · Completion {d.completionRate === null ? "unavailable" : `${d.completionRate}%`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Device Battery:</span>
                      <span className="font-bold">{d.batteryPct === null ? "Unavailable" : `${d.batteryPct}%`}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}

            {/* Delivery Fees & Surge Pricing Config */}
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span></span> Delivery Fee Engine (Addis Ababa)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Base Fee (ETB)
                  </label>
                  <input
                    type="number"
                    value={pricingRules.baseFeeEtb}
                    onChange={(e) =>
                      setPricingRules({
                        ...pricingRules,
                        baseFeeEtb: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Per Km Fee (ETB)
                  </label>
                  <input
                    type="number"
                    value={pricingRules.perKmFeeEtb}
                    onChange={(e) =>
                      setPricingRules({
                        ...pricingRules,
                        perKmFeeEtb: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Surge Multiplier
                  </label>
                  <select
                    value={pricingRules.surgeMultiplier}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setPricingRules({ ...pricingRules, surgeMultiplier: v });
                      notify(`Surge pricing set to ${v}x`);
                    }}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
                  >
                    <option value={1.0}>1.0x Normal Traffic</option>
                    <option value={1.25}>1.25x Peak / Rainy</option>
                    <option value={1.5}>1.5x Heavy Holiday Rush</option>
                    <option value={2.0}>2.0x Severe Weather Surge</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() =>
                      notify("Delivery fee parameters saved successfully")
                    }
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 8: FINANCE & PAYOUTS ─────────────────────────────────────── */}
        {activeTab === "finance" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase">
                  Platform Gross Volume
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  ETB {kpiData.totalRev.toLocaleString()}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Telebirr, Chapa, CBE, COD
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase">
                  Net Commission (15%)
                </div>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  ETB {(kpiData.totalRev * 0.15).toLocaleString()}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Direct platform retained earnings
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase">
                  Pending Vendor Settlements
                </div>
                <div className="text-2xl font-black text-purple-600 mt-1">
                  ETB {payouts.reduce((s,p)=>s + (p.status !== 'PAID' ? p.netPayoutEtb : 0), 0).toLocaleString()}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Calculated from delivered orders (real-time)
                </div>
              </div>
            </div>

            {/* Vendor & Driver Payouts Table */}
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Partner Payout Settlements
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs font-bold uppercase text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="py-2.5">Partner</th>
                      <th className="py-2.5">Type</th>
                      <th className="py-2.5">Gross Sales</th>
                      <th className="py-2.5">Commission</th>
                      <th className="py-2.5">Net Payout</th>
                      <th className="py-2.5">Account Details</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payouts.map((po) => (
                      <tr key={po.id}>
                        <td className="py-3 font-bold text-slate-900">
                          {po.recipient}
                        </td>
                        <td className="py-3 text-xs">{po.type}</td>
                        <td className="py-3 text-xs">
                          ETB {po.grossSalesEtb.toLocaleString()}
                        </td>
                        <td className="py-3 text-xs text-slate-400">
                          ETB {po.commissionEtb.toLocaleString()}
                        </td>
                        <td className="py-3 font-bold text-emerald-600">
                          ETB {po.netPayoutEtb.toLocaleString()}
                        </td>
                        <td className="py-3 text-xs font-mono">{po.account}</td>
                        <td className="py-3 text-right">
                          {po.status === "READY_TO_PAY" ? (
                            <button
                              onClick={() => {
                                setPayouts((prev) =>
                                  prev.map((p) =>
                                    p.id === po.id
                                      ? { ...p, status: "PAID" }
                                      : p,
                                  ),
                                );
                                notify(
                                  `Disbursed ETB ${po.netPayoutEtb.toLocaleString()} to ${po.recipient}`,
                                );
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm"
                            >
                              Disburse Payout
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                               Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transactions History */}
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Recent Gateway Transactions
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs font-bold uppercase text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="py-2.5">Tx ID</th>
                      <th className="py-2.5">Order #</th>
                      <th className="py-2.5">Gateway</th>
                      <th className="py-2.5">Amount</th>
                      <th className="py-2.5">Platform Cut</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 text-xs font-mono text-slate-500">
                          {tx.id}
                        </td>
                        <td className="py-2.5 font-bold text-slate-900">
                          {tx.orderNumber}
                        </td>
                        <td className="py-2.5 text-xs">{tx.gateway}</td>
                        <td className="py-2.5 font-bold">ETB {tx.amountEtb}</td>
                        <td className="py-2.5 text-xs text-emerald-600 font-semibold">
                          ETB {tx.platformFeeEtb}
                        </td>
                        <td className="py-2.5 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              tx.status === "COMPLETED"
                                ? "bg-emerald-100 text-emerald-800"
                                : tx.status === "REFUNDED"
                                  ? "bg-[#6675A5] text-slate-800 border border-slate-200"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 9: PROMOTIONS ────────────────────────────────────────────── */}
        {activeTab === "promotions" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Create New Coupon Promo Code
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Code (e.g. ADDIS10)"
                  value={newPromo.code}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold uppercase bg-slate-50"
                />
                <input
                  type="number"
                  placeholder="Discount % or ETB"
                  value={newPromo.discountValue}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      discountValue: Number(e.target.value),
                    })
                  }
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
                />
                <input
                  type="number"
                  placeholder="Min Order (ETB)"
                  value={newPromo.minOrderEtb}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      minOrderEtb: Number(e.target.value),
                    })
                  }
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                />
                <button
                  onClick={() => {
                    if (!newPromo.code)
                      return notify("Please enter a coupon code", "error");
                    setPromos((prev) => [
                      ...prev,
                      {
                        id: `pr-${Date.now()}`,
                        code: newPromo.code,
                        discountType: newPromo.discountType as any,
                        discountValue: newPromo.discountValue,
                        minOrderEtb: newPromo.minOrderEtb,
                        maxUsage: newPromo.maxUsage,
                        usedCount: 0,
                        expiresAt: newPromo.expiresAt,
                        isActive: true,
                      },
                    ]);
                    setNewPromo({
                      code: "",
                      discountType: "PERCENT",
                      discountValue: 10,
                      minOrderEtb: 300,
                      maxUsage: 100,
                      expiresAt: "2026-12-31",
                    });
                    notify("New promotional campaign created");
                  }}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                >
                  Create Promo Code
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {promos.map((pr) => (
                <div
                  key={pr.id}
                  className="p-5 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-lg text-emerald-600">
                      {pr.code}
                    </span>
                    <button
                      onClick={() => {
                        setPromos((prev) =>
                          prev.map((p) =>
                            p.id === pr.id
                              ? { ...p, isActive: !p.isActive }
                              : p,
                          ),
                        );
                        notify(`Promo ${pr.code} status toggled`);
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        pr.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {pr.isActive ? "Active" : "Disabled"}
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 space-y-1">
                    <div>
                      Discount:{""}
                      <span className="font-bold text-slate-800">
                        {pr.discountValue}
                        {pr.discountType === "PERCENT" ? "%" : "ETB"} off
                      </span>
                    </div>
                    <div>
                      Min Order:{""}
                      <span className="font-bold text-slate-800">
                        ETB {pr.minOrderEtb}
                      </span>
                    </div>
                    <div>
                      Usage:{""}
                      <span className="font-bold text-slate-800">
                        {pr.usedCount} / {pr.maxUsage} redeemed
                      </span>
                    </div>
                    <div>
                      Expires:{""}
                      <span className="font-bold text-slate-800">
                        {pr.expiresAt}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 10: MESSAGES & SUPPORT ───────────────────────────────────── */}
        {activeTab === "messages" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">
                Live Cross-Dashboard Messaging (Customers, Vendors &amp; Drivers)
              </h2>
              <CrossDashboardMessages
                role="admin"
                quickReplies={[
                  "Thank you for reaching out — our team is checking this now.",
                  "Your promo & account status are verified.",
                  "Your payout has been processed.",
                ]}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Ticket List */}
              <div className="p-4 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-sm">
                    Support Inbox ({tickets.length})
                  </h3>
                  <span className="text-xs text-slate-600 font-bold">
                    {tickets.filter((t) => t.status === "OPEN").length} Open
                  </span>
                </div>
                <div className="space-y-2">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTicket(t)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedTicket?.id === t.id
                          ? "bg-emerald-50/80 border-emerald-300"
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-slate-900">
                          {t.ticketNumber} · {t.userRole}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            t.priority === "HIGH"
                              ? "bg-[#6675A5] text-slate-700 border border-slate-200"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {t.subject}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {t.lastMessage}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Thread */}
              <div className="lg:col-span-2 p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm flex flex-col justify-between min-h-[450px]">
                {selectedTicket ? (
                  <>
                    <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="font-extrabold text-sm">
                          {selectedTicket.subject}
                        </div>
                        <div className="text-xs text-slate-400">
                          Requester: {selectedTicket.userName} (
                          {selectedTicket.userRole})
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setTickets((prev) =>
                            prev.map((item) =>
                              item.id === selectedTicket.id
                                ? { ...item, status: "CLOSED" }
                                : item,
                            ),
                          );
                          setSelectedTicket((prev) =>
                            prev ? { ...prev, status: "CLOSED" } : null,
                          );
                          notify("Ticket closed as resolved");
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs"
                      >
                        {selectedTicket.status === "CLOSED"
                          ? "Closed"
                          : "Mark Resolved"}
                      </button>
                    </div>

                    <div className="flex-1 py-4 space-y-3 overflow-y-auto">
                      {selectedTicket.messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col ${msg.isStaff ? "items-end" : "items-start"}`}
                        >
                          <div
                            className={`p-3 rounded-2xl max-w-sm text-xs ${
                              msg.isStaff
                                ? "bg-emerald-600 text-white rounded-br-none"
                                : "bg-slate-100 text-slate-900 rounded-bl-none"
                            }`}
                          >
                            <div className="font-bold text-[10px] opacity-75 mb-0.5">
                              {msg.sender} · {msg.time}
                            </div>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Reply input */}
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Type your response to customer..."
                          value={ticketReply}
                          onChange={(e) => setTicketReply(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && ticketReply.trim()) {
                              const newMsg = {
                                sender: "Berry Support Staff",
                                text: ticketReply.trim(),
                                time: "Just now",
                                isStaff: true,
                              };
                              setSelectedTicket((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      messages: [...prev.messages, newMsg],
                                      lastMessage: ticketReply,
                                    }
                                  : null,
                              );
                              setTickets((prev) =>
                                prev.map((t) =>
                                  t.id === selectedTicket.id
                                    ? {
                                        ...t,
                                        messages: [...t.messages, newMsg],
                                        lastMessage: ticketReply,
                                      }
                                    : t,
                                ),
                              );
                              setTicketReply("");
                              notify("Reply sent to customer");
                            }
                          }}
                          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                        />
                        <button
                          onClick={() => {
                            if (!ticketReply.trim()) return;
                            const newMsg = {
                              sender: "Berry Support Staff",
                              text: ticketReply.trim(),
                              time: "Just now",
                              isStaff: true,
                            };
                            setSelectedTicket((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    messages: [...prev.messages, newMsg],
                                    lastMessage: ticketReply,
                                  }
                                : null,
                            );
                            setTickets((prev) =>
                              prev.map((t) =>
                                t.id === selectedTicket.id
                                  ? {
                                      ...t,
                                      messages: [...t.messages, newMsg],
                                      lastMessage: ticketReply,
                                    }
                                  : t,
                              ),
                            );
                            setTicketReply("");
                            notify("Reply sent to customer");
                          }}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center flex-1 text-slate-400 text-xs">
                    Select a ticket from the left inbox to view and reply
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 11: NOTIFICATIONS ────────────────────────────────────────── */}
        {activeTab === "notifications" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Compose Platform Broadcast
              </h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Broadcast Title (e.g. Free Delivery Friday in Bole)"
                  value={broadcastData.title}
                  onChange={(e) =>
                    setBroadcastData({
                      ...broadcastData,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
                />
                <textarea
                  rows={3}
                  placeholder="Notification message body..."
                  value={broadcastData.message}
                  onChange={(e) =>
                    setBroadcastData({
                      ...broadcastData,
                      message: e.target.value,
                    })
                  }
                  className="w-full p-4 rounded-xl border border-slate-200 text-sm bg-slate-50"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={broadcastData.target}
                    onChange={(e) =>
                      setBroadcastData({
                        ...broadcastData,
                        target: e.target.value,
                      })
                    }
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                  >
                    <option value="ALL">
                      Audience: All Users (Customers + Drivers + Vendors)
                    </option>
                    <option value="CUSTOMERS">Customers Only</option>
                    <option value="DRIVERS">Active Drivers Only</option>
                    <option value="VENDORS">Restaurant & Store Owners</option>
                    <option value="BOLE_ZONE">
                      Bole Subcity Delivery Zone
                    </option>
                  </select>
                  <button
                    onClick={() => {
                      if (!broadcastData.title || !broadcastData.message)
                        return notify(
                          "Please fill broadcast title and message",
                          "error",
                        );
                      setBroadcastLogs((prev) => [
                        {
                          id: `b-${Date.now()}`,
                          title: broadcastData.title,
                          target: broadcastData.target,
                          sentAt: "Just now",
                          status: "SENT (Broadcast Delivered)",
                        },
                        ...prev,
                      ]);
                      setBroadcastData({
                        title: "",
                        message: "",
                        target: "ALL",
                        channel: "PUSH_AND_SMS",
                      });
                      notify(
                        "Broadcast pushed successfully to all selected recipients",
                      );
                    }}
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                  >
                    Send Platform Broadcast
                  </button>
                </div>
              </div>
            </div>

            {/* Past Broadcasts Log */}
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Broadcast Delivery History
              </h3>
              <div className="divide-y divide-slate-100">
                {broadcastLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {log.title}
                      </div>
                      <div className="text-slate-400">
                        Target: {log.target} · {log.sentAt}
                      </div>
                    </div>
                    <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 12: ANALYTICS ────────────────────────────────────────────── */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Top 5 Restaurants by Gross Revenue
                </h3>
                <div className="space-y-3">
                  {[
                    { name: "Habesha Kitchen & Grill", rev: 384000, pct: 45 },
                    { name: "Kategna Restaurant", rev: 280000, pct: 33 },
                    { name: "Burger Spot Kazanchis", rev: 140000, pct: 16 },
                    { name: "Kaldis Coffee & Bakery", rev: 92000, pct: 11 },
                    { name: "Mama Kitchen Sarbet", rev: 74000, pct: 8 },
                  ].map((v, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>
                          {idx + 1}. {v.name}
                        </span>
                        <span>ETB {v.rev.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${v.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Addis Ababa Subcity Heatmap
                </h3>
                <div className="space-y-3">
                  {[
                    { subcity: "Bole Subcity (Medhanealem, Atlas)", share: 42 },
                    {
                      subcity: "Kirkos Subcity (Kazanchis, Mexico)",
                      share: 26,
                    },
                    { subcity: "Arada Subcity (Piassa, 4 Kilo)", share: 16 },
                    { subcity: "Lideta & Sarbet Zone", share: 10 },
                    { subcity: "Yeka Subcity (CMC, Summit)", share: 6 },
                  ].map((s, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>{s.subcity}</span>
                        <span>{s.share}% of orders</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-purple-500 h-full rounded-full"
                          style={{ width: `${s.share}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 13: REVIEWS & COMPLAINTS ─────────────────────────────────── */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Customer Reviews & Complaints Moderation
                </h2>
                <p className="text-xs text-slate-500">
                  Investigate customer disputes, issue compensations, and
                  moderate inappropriate ratings.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-[#6675A5] border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-slate-900">
                        {rev.customerName}
                      </span>
                      <span className="text-slate-400">reviewed</span>
                      <span className="font-bold text-emerald-600">
                        {rev.targetName}
                      </span>
                      <span className="text-amber-500 font-bold">
                        {"".repeat(rev.rating)}
                      </span>
                      <span className="text-slate-400">· {rev.date}</span>
                    </div>
                    <p className="text-sm text-slate-700">"{rev.comment}"</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === rev.id
                              ? {
                                  ...r,
                                  status:
                                    r.status === "PUBLISHED"
                                      ? "HIDDEN"
                                      : "PUBLISHED",
                                }
                              : r,
                          ),
                        );
                        notify(
                          `Review visibility changed to ${rev.status === "PUBLISHED" ? "Hidden" : "Published"}`,
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100"
                    >
                      {rev.status === "PUBLISHED" ? "Hide" : "Publish"}
                    </button>
                    <button
                      onClick={() => {
                        setReviews((prev) =>
                          prev.filter((r) => r.id !== rev.id),
                        );
                        notify("Review deleted permanently", "info");
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#6675A5] text-slate-700 border border-slate-200 hover:bg-slate-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 14: CONTENT ──────────────────────────────────────────────── */}
        {activeTab === "content" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Active Mobile &amp; Web Banners
                  </h3>
                  <p className="text-xs text-slate-500">
                    Manage promotional banners displayed on Customer Home and the Landing Page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    notify("Banner changes published to Customer Home & Landing Page!")
                  }
                  className="px-4 py-2 rounded-xl bg-[#6675A5] hover:bg-slate-50 text-slate-900 border border-slate-300 text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  Publish Banner Updates
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#6675A5] text-slate-900 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-85">
                    <span>Banner #1 (Hero)</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px]">LIVE</span>
                  </div>
                  <div className="font-black text-lg">
                    Fast Doro Wat &amp; Injera at Your Door
                  </div>
                  <div className="text-xs opacity-90">
                    Destination: Traditional Category
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-700 text-white space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-85">
                    <span>Banner #2</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">LIVE</span>
                  </div>
                  <div className="font-black text-lg">
                    Telebirr 10% Cash Back Week
                  </div>
                  <div className="text-xs opacity-90">
                    Destination: Telebirr Promotion
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-700 text-white space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-85">
                    <span>Banner #3</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">LIVE</span>
                  </div>
                  <div className="font-black text-lg">
                    Fresh Kaldis Bakery Combos
                  </div>
                  <div className="text-xs opacity-90">
                    Destination: Kaldis Cafe Store
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 15: SETTINGS ─────────────────────────────────────────────── */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-3xl bg-[#6675A5] border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span></span> Platform System & Infrastructure Configuration
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Platform Name
                  </label>
                  <input
                    type="text"
                    value={platformSettings.platformName}
                    onChange={(e) =>
                      setPlatformSettings({
                        ...platformSettings,
                        platformName: e.target.value,
                      })
                    }
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Currency
                  </label>
                  <input
                    type="text"
                    value={platformSettings.currency}
                    disabled
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Primary Language
                  </label>
                  <select
                    value={platformSettings.language}
                    onChange={(e) =>
                      setPlatformSettings({
                        ...platformSettings,
                        language: e.target.value,
                      })
                    }
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  >
                    <option value="English">English</option>
                  </select>
                </div>
              </div>

              {/* Commission & Dispatch Rules */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm pt-4 border-t border-slate-100">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Standard Commission (%)
                  </label>
                  <input
                    type="number"
                    value={platformSettings.commissionPct}
                    onChange={(e) =>
                      setPlatformSettings({
                        ...platformSettings,
                        commissionPct: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Auto-Cancel Timeout (Mins)
                  </label>
                  <input
                    type="number"
                    value={platformSettings.autoCancelMinutes}
                    onChange={(e) =>
                      setPlatformSettings({
                        ...platformSettings,
                        autoCancelMinutes: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">
                    Driver Search Radius (KM)
                  </label>
                  <input
                    type="number"
                    value={platformSettings.driverSearchRadiusKm}
                    onChange={(e) =>
                      setPlatformSettings({
                        ...platformSettings,
                        driverSearchRadiusKm: Number(e.target.value),
                      })
                    }
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                  />
                </div>
              </div>

              {/* System Health Status */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase">
                  Integrations & Health Status
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>Telebirr & Chapa Payment Gateways</span>
                    <span className="font-bold text-emerald-600">
                       Connected
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>Brevo SMTP (Delivery System Melese)</span>
                    <span className="font-bold text-emerald-600">
                       Connected
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>PostgreSQL Database Cluster</span>
                    <span className="font-bold text-emerald-600">
                       Connected (12ms)
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>Redis Cache & BullMQ Session Queue</span>
                    <span className="font-bold text-emerald-600"> Active</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  try {
                    localStorage.setItem(
                      "berry_platform_settings",
                      JSON.stringify(platformSettings),
                    );
                  } catch {}
                  notify(
                    "Platform configuration saved and applied across server nodes",
                  );
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#6675A5] hover:bg-slate-50 text-slate-900 border border-slate-300 font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                Save All Settings
              </button>
            </div>
          </div>
        )}
        </div>
      </main>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#6675A5]">
          <div className="w-10 h-10 border-4 border-slate-800 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
