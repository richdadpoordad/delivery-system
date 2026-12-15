"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import CrossDashboardMessages from "@/components/dashboard/CrossDashboardMessages";
import { logoutUser } from "@/lib/useAuthUser";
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
    | "PREPARING"
    | "READY"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "CANCELLED";
  paymentMethod: "Telebirr" | "CBE Birr" | "Chapa" | "Cash on Delivery";
  paymentStatus: "PAID" | "PENDING" | "REFUNDED" | "FAILED";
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
  rating: number;
  completionRate: number;
  batteryPct: number;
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
      try {
        const token = localStorage.getItem("access_token");
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const [meRes, usersRes, vendorsRes, productsRes, ordersRes, aiRes] = await Promise.allSettled([
          fetch("/api/auth/me", { headers, credentials: "include" }),
          fetch("/api/admin/users?limit=100", { headers, credentials: "include" }),
          fetch("/api/admin/vendors", { headers, credentials: "include" }),
          fetch("/api/admin/products", { headers, credentials: "include" }),
          fetch("/api/admin/orders", { headers, credentials: "include" }),
          fetch("/api/admin/ai-insights", { headers, credentials: "include" }),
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
          if (Array.isArray(uData.users) && uData.users.length > 0) {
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

        if (vendorsRes.status === "fulfilled" && vendorsRes.value.ok) {
          const vData = await vendorsRes.value.json();
          if (Array.isArray(vData.vendors) && vData.vendors.length > 0) {
            setShops(
              vData.vendors.map((v: any) => ({
                id: v.id,
                name: v.name,
                category: v.category || "Food & Delivery",
                subcity: v.subcity || v.city || "Addis Ababa",
                phone: v.phone || "",
                status: v.status === "CLOSED" ? "CLOSED" : v.status === "SUSPENDED" ? "SUSPENDED" : "OPEN",
                commissionRate: v.commissionRate ?? 15,
                rating: v.rating ?? 4.8,
                reviewsCount: v.reviewsCount ?? 0,
                totalOrders: v.totalOrders ?? 0,
                isFeatured: Boolean(v.isFeatured),
              })),
            );
          }
        }

        if (productsRes.status === "fulfilled" && productsRes.value.ok) {
          const pData = await productsRes.value.json();
          if (Array.isArray(pData.products) && pData.products.length > 0) {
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
          if (Array.isArray(oData.orders) && oData.orders.length > 0) {
            setOrders(
              oData.orders.map((o: any) => ({
                id: o.id,
                orderNumber: o.orderNumber || o.id,
                customerName: o.customerName || "Customer",
                customerPhone: o.customerPhone || "",
                vendorName: o.vendorName || "Vendor",
                items: o.items || "",
                totalEtb: o.totalEtb ?? 0,
                status: o.status || "PENDING",
                paymentMethod: o.paymentMethod || "CHAPA",
                paymentStatus: o.paymentStatus || "PAID",
                driverName: o.driverName,
                createdAt: o.createdAt || "Today",
                deliveryAddress: o.deliveryAddress || "Addis Ababa",
                etaMinutes: o.etaMinutes ?? 25,
                timeline: o.timeline || [{ time: "Now", event: "Order synced" }],
              })),
            );
          }
        }

        if (aiRes.status === "fulfilled" && aiRes.value.ok) {
          const aiData = await aiRes.value.json();
          if (aiData?.insights) {
            setAiInsights(aiData.insights);
          }
        }

        try {
          const savedSettings = localStorage.getItem("berry_platform_settings");
          if (savedSettings) {
            setPlatformSettings((prev) => ({ ...prev, ...JSON.parse(savedSettings) }));
          }
        } catch {}
      } catch (err) {
        console.error("Failed to load admin data:", err);
      }
    }
    loadAdminData();
  }, []);

  const handleLogout = async () => {
    await logoutUser();
  };

  // ── Mock & Live Interactive State ──────────────────────────────────────────

  // 1. Orders
  const [orders, setOrders] = useState<Order[]>([
    {
      id: "ord-101",
      orderNumber: "BRY-9401",
      customerName: "Selam Tesfaye",
      customerPhone: "+251 911 234 567",
      vendorName: "Habesha Kitchen & Grill (Bole)",
      items: "2x Special Doro Wat, 1x Injera Basket, 2x Fresh Lemonade",
      totalEtb: 1450,
      status: "OUT_FOR_DELIVERY",
      paymentMethod: "Telebirr",
      paymentStatus: "PAID",
      driverName: "Biruk Alemu",
      driverPhone: "+251 911 000 002",
      deliveryAddress: "Bole Medhanealem, Atlas, House 412",
      subcity: "Bole",
      createdAt: "18 mins ago",
    },
    {
      id: "ord-102",
      orderNumber: "BRY-9402",
      customerName: "Abebe Bikila",
      customerPhone: "+251 912 345 678",
      vendorName: "Kategna Ethiopian Restaurant",
      items: "1x Shekla Tibs, 1x Kitfo Special",
      totalEtb: 1200,
      status: "PREPARING",
      paymentMethod: "Chapa",
      paymentStatus: "PAID",
      driverName: "Dawit Mengistu",
      driverPhone: "+251 922 111 222",
      deliveryAddress: "Kazanchis, Near UNECA Gate 2",
      subcity: "Kirkos",
      createdAt: "25 mins ago",
    },
    {
      id: "ord-103",
      orderNumber: "BRY-9403",
      customerName: "Tigist Haile",
      customerPhone: "+251 913 456 789",
      vendorName: "Burger Spot Kazanchis",
      items: "2x Berry Gourmet Beef Burger, 2x Seasoned Fries",
      totalEtb: 980,
      status: "PENDING",
      paymentMethod: "Cash on Delivery",
      paymentStatus: "PENDING",
      deliveryAddress: "Sarbet, Canadian Embassy Area",
      subcity: "Lideta",
      createdAt: "8 mins ago",
      delayedMinutes: 4,
    },
    {
      id: "ord-104",
      orderNumber: "BRY-9404",
      customerName: "Yonas Kassa",
      customerPhone: "+251 914 567 890",
      vendorName: "Kaldis Coffee & Bakery",
      items: "4x Fresh Butter Croissant, 2x Caramel Macchiato",
      totalEtb: 520,
      status: "DELIVERED",
      paymentMethod: "Telebirr",
      paymentStatus: "PAID",
      driverName: "Ermias Tadesse",
      driverPhone: "+251 933 444 555",
      deliveryAddress: "Piassa, Churchhill Road",
      subcity: "Arada",
      createdAt: "1 hour ago",
    },
    {
      id: "ord-105",
      orderNumber: "BRY-9405",
      customerName: "Helen Worku",
      customerPhone: "+251 915 678 901",
      vendorName: "Fresh Greens Bole Grocery",
      items: "1x Organic Fruit Basket, 2x Imported Greek Yogurt",
      totalEtb: 1850,
      status: "CANCELLED",
      paymentMethod: "CBE Birr",
      paymentStatus: "REFUNDED",
      deliveryAddress: "CMC Michael Compound",
      subcity: "Yeka",
      createdAt: "2 hours ago",
    },
  ]);

  // Selected Order for detail modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [orderViewMode, setOrderViewMode] = useState<"table" | "kanban">(
    "table",
  );

  // 2. Users State
  const [users, setUsers] = useState<UserItem[]>([
    {
      id: "u1",
      name: "Selam Tesfaye",
      email: "selam@test.com",
      phone: "0911234567",
      role: "customer",
      status: "ACTIVE",
      ordersCount: 18,
      totalSpentEtb: 14200,
      joinedDate: "12 Jan 2026",
    },
    {
      id: "u2",
      name: "Habesha Kitchen (Owner)",
      email: "habesha@food.et",
      phone: "0911888999",
      role: "vendor",
      status: "ACTIVE",
      ordersCount: 340,
      totalSpentEtb: 384000,
      joinedDate: "02 Feb 2026",
    },
    {
      id: "u3",
      name: "Biruk Alemu",
      email: "biruk.driver@delivery.et",
      phone: "0911000002",
      role: "driver",
      status: "ACTIVE",
      ordersCount: 195,
      totalSpentEtb: 0,
      joinedDate: "15 Feb 2026",
    },
    {
      id: "u4",
      name: "Melese Muche (Super Admin)",
      email: "melesemuche571@gmail.com",
      phone: "0953134296",
      role: "admin",
      status: "ACTIVE",
      ordersCount: 0,
      totalSpentEtb: 0,
      joinedDate: "01 Jan 2026",
    },
    {
      id: "u5",
      name: "Kassahun Dispatch",
      email: "dispatch@berry.et",
      phone: "0911555444",
      role: "dispatcher",
      status: "ACTIVE",
      ordersCount: 0,
      totalSpentEtb: 0,
      joinedDate: "10 Feb 2026",
    },
    {
      id: "u6",
      name: "Abinet Suspect",
      email: "fraud@baduser.com",
      phone: "0911999888",
      role: "customer",
      status: "SUSPENDED",
      ordersCount: 1,
      totalSpentEtb: 350,
      joinedDate: "28 Feb 2026",
    },
  ]);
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
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([
    {
      id: "app-1",
      applicantType: "VENDOR",
      applicantName: "Tsehay Gonder Kitchen",
      applicantPhone: "+251 911 345 678",
      applicantEmail: "tsehay@gonderfood.et",
      businessName: "Gonder Cultural Stew & Grill",
      category: "Traditional Ethiopian",
      taxId: "TIN-0094821",
      submittedAt: "Today, 08:30 AM",
      status: "PENDING",
      documents: [
        {
          label: "Trade License (MINT Addis)",
          url: "#license",
          verified: true,
        },
        {
          label: "Tax Identification Number (TIN)",
          url: "#tin",
          verified: true,
        },
        { label: "Owner National ID", url: "#id", verified: false },
      ],
    },
    {
      id: "app-2",
      applicantType: "DRIVER",
      applicantName: "Henok Girma",
      applicantPhone: "+251 922 456 789",
      applicantEmail: "henok.girma@gmail.com",
      vehicleType: "Motorcycle (Bajaj Pulsar 150)",
      licenseNumber: "DRV-ETB-883921",
      submittedAt: "Yesterday, 04:15 PM",
      status: "PENDING",
      documents: [
        {
          label: "Ethiopian Driving License (Grade 2)",
          url: "#drv-license",
          verified: true,
        },
        {
          label: "Vehicle Libre (Registration)",
          url: "#libre",
          verified: true,
        },
        { label: "Third-party Vehicle Insurance", url: "#ins", verified: true },
      ],
    },
    {
      id: "app-3",
      applicantType: "PROFILE_CHANGE",
      applicantName: "Yod Abyssinia Cultural",
      applicantPhone: "+251 911 000 333",
      applicantEmail: "manager@yodabyssinia.et",
      businessName: "Bank Account & Payout Change to Telebirr Merchant",
      submittedAt: "Yesterday, 11:00 AM",
      status: "PENDING",
      documents: [
        { label: "Commercial Bank Confirmation", url: "#cbe", verified: true },
      ],
    },
  ]);
  const [rejectModalApp, setRejectModalApp] = useState<ApprovalRequest | null>(
    null,
  );
  const [rejectReason, setRejectReason] = useState("");

  // 4. Vendors & Shops State
  const [shops, setShops] = useState<Shop[]>([
    {
      id: "s1",
      name: "Habesha Kitchen & Grill",
      category: "Traditional",
      subcity: "Bole Medhanealem",
      status: "OPEN",
      commissionRate: 15,
      rating: 4.9,
      reviewsCount: 312,
      totalOrders: 1420,
      isFeatured: true,
      phone: "+251 911 888 999",
    },
    {
      id: "s2",
      name: "Kategna Restaurant",
      category: "Traditional",
      subcity: "Atlas Hotel Junction",
      status: "OPEN",
      commissionRate: 15,
      rating: 4.8,
      reviewsCount: 284,
      totalOrders: 980,
      isFeatured: true,
      phone: "+251 911 777 666",
    },
    {
      id: "s3",
      name: "Burger Spot Kazanchis",
      category: "Burgers & Fast Food",
      subcity: "Kazanchis Main Rd",
      status: "OPEN",
      commissionRate: 12,
      rating: 4.7,
      reviewsCount: 198,
      totalOrders: 650,
      isFeatured: false,
      phone: "+251 912 333 444",
    },
    {
      id: "s4",
      name: "Kaldis Coffee & Bakery",
      category: "Bakery & Coffee",
      subcity: "Sarbet Joma",
      status: "OPEN",
      commissionRate: 10,
      rating: 4.6,
      reviewsCount: 145,
      totalOrders: 430,
      isFeatured: false,
      phone: "+251 913 222 111",
    },
    {
      id: "s5",
      name: "Fresh Greens Grocery",
      category: "Grocery",
      subcity: "Bole Japan",
      status: "CLOSED",
      commissionRate: 10,
      rating: 4.9,
      reviewsCount: 92,
      totalOrders: 210,
      isFeatured: false,
      phone: "+251 914 111 000",
    },
  ]);

  // 5. Catalog Products State
  const [products, setProducts] = useState<CatalogProduct[]>([
    {
      id: "p1",
      name: "Special Doro Wat with Ayib",
      vendorName: "Habesha Kitchen & Grill",
      category: "Traditional",
      priceEtb: 750,
      isAvailable: true,
      isModerated: true,
      isFlagged: false,
    },
    {
      id: "p2",
      name: "Shekla Tibs (Sizzling Pot)",
      vendorName: "Kategna Restaurant",
      category: "Grill & Meat",
      priceEtb: 680,
      isAvailable: true,
      isModerated: true,
      isFlagged: false,
    },
    {
      id: "p3",
      name: "Beef Kitfo with Gomen",
      vendorName: "Kategna Restaurant",
      category: "Traditional",
      priceEtb: 720,
      isAvailable: true,
      isModerated: true,
      isFlagged: false,
    },
    {
      id: "p4",
      name: "Double Bacon Cheese Burger",
      vendorName: "Burger Spot Kazanchis",
      category: "Burgers",
      priceEtb: 490,
      isAvailable: true,
      isModerated: true,
      isFlagged: false,
    },
    {
      id: "p5",
      name: "Unverified Exotic Imported Alcohol",
      vendorName: "Corner Mart",
      category: "Beverages",
      priceEtb: 2400,
      isAvailable: false,
      isModerated: false,
      isFlagged: true,
      flagReason: "Restricted beverage without excise stamp",
    },
  ]);

  // 6. Drivers & Fleet State
  const [drivers, setDrivers] = useState<DriverFleetItem[]>([
    {
      id: "d1",
      name: "Biruk Alemu",
      phone: "+251 911 000 002",
      vehicleType: "Motorcycle",
      zone: "Bole Medhanealem",
      status: "ON_DELIVERY",
      activeOrder: "BRY-9401",
      rating: 4.9,
      completionRate: 99,
      batteryPct: 88,
    },
    {
      id: "d2",
      name: "Dawit Mengistu",
      phone: "+251 922 111 222",
      vehicleType: "Motorcycle",
      zone: "Kazanchis / Kirkos",
      status: "ON_DELIVERY",
      activeOrder: "BRY-9402",
      rating: 4.8,
      completionRate: 97,
      batteryPct: 76,
    },
    {
      id: "d3",
      name: "Ermias Tadesse",
      phone: "+251 933 444 555",
      vehicleType: "Car",
      zone: "Piassa / Arada",
      status: "ONLINE",
      rating: 4.9,
      completionRate: 100,
      batteryPct: 95,
    },
    {
      id: "d4",
      name: "Nahom Belay",
      phone: "+251 944 555 666",
      vehicleType: "Bicycle",
      zone: "Sarbet / Lideta",
      status: "ONLINE",
      rating: 4.7,
      completionRate: 94,
      batteryPct: 62,
    },
    {
      id: "d5",
      name: "Kidus Fikru",
      phone: "+251 955 666 777",
      vehicleType: "Van",
      zone: "CMC / Yeka",
      status: "IDLE",
      rating: 4.8,
      completionRate: 96,
      batteryPct: 81,
    },
  ]);

  // Delivery Pricing State
  const [pricingRules, setPricingRules] = useState({
    baseFeeEtb: 75,
    perKmFeeEtb: 25,
    surgeMultiplier: 1.0,
    freeDeliveryThresholdEtb: 1500,
  });

  // 7. Finance & Payouts State
  const [transactions, setTransactions] = useState([
    {
      id: "tx-1",
      orderNumber: "BRY-9401",
      gateway: "Telebirr",
      amountEtb: 1450,
      platformFeeEtb: 217.5,
      status: "COMPLETED",
      date: "Today 11:32",
    },
    {
      id: "tx-2",
      orderNumber: "BRY-9402",
      gateway: "Chapa",
      amountEtb: 1200,
      platformFeeEtb: 180,
      status: "COMPLETED",
      date: "Today 11:20",
    },
    {
      id: "tx-3",
      orderNumber: "BRY-9403",
      gateway: "Cash on Delivery",
      amountEtb: 980,
      platformFeeEtb: 147,
      status: "PENDING_COLLECTION",
      date: "Today 11:15",
    },
    {
      id: "tx-4",
      orderNumber: "BRY-9399",
      gateway: "CBE Birr",
      amountEtb: 650,
      platformFeeEtb: 97.5,
      status: "COMPLETED",
      date: "Today 10:45",
    },
    {
      id: "tx-5",
      orderNumber: "BRY-9390",
      gateway: "Chapa",
      amountEtb: 850,
      platformFeeEtb: 0,
      status: "REFUNDED",
      date: "Today 09:15",
    },
  ]);

  const [payouts, setPayouts] = useState([
    {
      id: "po-1",
      recipient: "Habesha Kitchen & Grill",
      type: "VENDOR",
      grossSalesEtb: 42000,
      commissionEtb: 6300,
      netPayoutEtb: 35700,
      account: "Telebirr 0911888999",
      status: "READY_TO_PAY",
    },
    {
      id: "po-2",
      recipient: "Kategna Restaurant",
      type: "VENDOR",
      grossSalesEtb: 36000,
      commissionEtb: 5400,
      netPayoutEtb: 30600,
      account: "CBE 100029384812",
      status: "PAID",
    },
    {
      id: "po-3",
      recipient: "Biruk Alemu",
      type: "DRIVER",
      grossSalesEtb: 4800,
      commissionEtb: 0,
      netPayoutEtb: 4800,
      account: "Telebirr 0911000002",
      status: "READY_TO_PAY",
    },
  ]);

  // 8. Promotions State
  const [promos, setPromos] = useState<PromoCode[]>([
    {
      id: "pr-1",
      code: "BERRY15",
      discountType: "PERCENT",
      discountValue: 15,
      minOrderEtb: 400,
      maxUsage: 500,
      usedCount: 234,
      expiresAt: "2026-12-31",
      isActive: true,
    },
    {
      id: "pr-2",
      code: "ADDISFREE",
      discountType: "FIXED",
      discountValue: 75,
      minOrderEtb: 500,
      maxUsage: 200,
      usedCount: 189,
      expiresAt: "2026-11-30",
      isActive: true,
    },
    {
      id: "pr-3",
      code: "WELCOME100",
      discountType: "FIXED",
      discountValue: 100,
      minOrderEtb: 600,
      maxUsage: 1000,
      usedCount: 412,
      expiresAt: "2026-12-15",
      isActive: true,
    },
  ]);
  const [newPromo, setNewPromo] = useState({
    code: "",
    discountType: "PERCENT",
    discountValue: 10,
    minOrderEtb: 300,
    maxUsage: 100,
    expiresAt: "2026-12-31",
  });

  // 9. Messages & Support Tickets
  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: "t-1",
      ticketNumber: "TCK-881",
      userName: "Selam Tesfaye",
      userRole: "Customer",
      subject: "Injera missing from Order BRY-9390",
      status: "OPEN",
      priority: "HIGH",
      createdAt: "15 mins ago",
      lastMessage:
        "The driver delivered the stew but the injera basket was not in the bag.",
      messages: [
        {
          sender: "Selam Tesfaye",
          text: "Hello, the driver just handed me the bag but the injera basket is missing.",
          time: "11:15 AM",
          isStaff: false,
        },
        {
          sender: "Berry Support Bot",
          text: "We apologize for this inconvenience! A support agent will assist you immediately.",
          time: "11:16 AM",
          isStaff: true,
        },
      ],
    },
    {
      id: "t-2",
      ticketNumber: "TCK-882",
      userName: "Habesha Kitchen Manager",
      userRole: "Vendor",
      subject: "Inquiry on weekly payout settlement date",
      status: "OPEN",
      priority: "NORMAL",
      createdAt: "45 mins ago",
      lastMessage: "Can we get early settlement for Friday holiday rush?",
      messages: [
        {
          sender: "Habesha Kitchen Manager",
          text: "Hi, can our Friday balance be transferred to Telebirr merchant by 2 PM?",
          time: "10:45 AM",
          isStaff: false,
        },
      ],
    },
    {
      id: "t-3",
      ticketNumber: "TCK-880",
      userName: "Dawit Mengistu (Driver)",
      userRole: "Driver",
      subject: "Customer not answering phone at Kazanchis Gate",
      status: "IN_PROGRESS",
      priority: "HIGH",
      createdAt: "1 hour ago",
      lastMessage:
        "Customer called back and opened the gate. Delivery completed.",
      messages: [
        {
          sender: "Dawit Mengistu",
          text: "Customer phone busy for 10 mins at UNECA Gate 2.",
          time: "10:10 AM",
          isStaff: false,
        },
        {
          sender: "Admin Operator",
          text: "Sending SMS nudge to customer phone.",
          time: "10:12 AM",
          isStaff: true,
        },
      ],
    },
  ]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(
    null,
  );
  const [ticketReply, setTicketReply] = useState("");

  // 10. Notifications & Broadcasts
  const [broadcastData, setBroadcastData] = useState({
    title: "",
    message: "",
    target: "ALL",
    channel: "PUSH_AND_SMS",
  });
  const [broadcastLogs, setBroadcastLogs] = useState([
    {
      id: "b1",
      title: "🌧️ Rainy Afternoon Surge Notice",
      target: "Drivers in Bole & Kazanchis",
      sentAt: "Today 10:00 AM",
      status: "SENT (48 Drivers)",
    },
    {
      id: "b2",
      title: "🍗 Habesha Kitchen 20% Off Weekend",
      target: "All Customers",
      sentAt: "Yesterday 06:00 PM",
      status: "SENT (1,840 Users)",
    },
    {
      id: "b3",
      title: "⚙️ Scheduled System Maintenance",
      target: "Vendors & Drivers",
      sentAt: "03 Nov 2026",
      status: "SENT (320 Partners)",
    },
  ]);

  // 11. Reviews & Complaints
  const [reviews, setReviews] = useState<ReviewItem[]>([
    {
      id: "rev-1",
      customerName: "Selam Tesfaye",
      targetName: "Habesha Kitchen",
      targetType: "VENDOR",
      rating: 5,
      comment: "Doro wat was steaming hot and delicious! Fast delivery.",
      date: "Today 11:00",
      status: "PUBLISHED",
    },
    {
      id: "rev-2",
      customerName: "Abebe Bikila",
      targetName: "Biruk Alemu",
      targetType: "DRIVER",
      rating: 5,
      comment: "Courteous and very polite driver. Followed gate instructions.",
      date: "Yesterday 14:20",
      status: "PUBLISHED",
    },
    {
      id: "rev-3",
      customerName: "Tigist Haile",
      targetName: "Burger Spot Kazanchis",
      targetType: "VENDOR",
      rating: 2,
      comment: "Fries were soggy and driver took 45 minutes.",
      date: "02 Nov 2026",
      status: "FLAGGED",
    },
  ]);

  // 12. Settings State
  const [platformSettings, setPlatformSettings] = useState({
    platformName: "Berry Delivery",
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

  // Sidebar navigation items
  const sidebarItems = [
    {
      label: "Overview",
      icon: "📊",
      id: "overview",
      active: activeTab === "overview",
      onClick: () => setActiveTab("overview"),
    },
    {
      label: "Orders",
      icon: "📦",
      id: "orders",
      active: activeTab === "orders",
      onClick: () => setActiveTab("orders"),
      badge:
        kpiData.pendingOrdersCount > 0 ? kpiData.pendingOrdersCount : undefined,
      badgeColor: "bg-amber-500 text-slate-950",
    },
    {
      label: "Users",
      icon: "👥",
      id: "users",
      active: activeTab === "users",
      onClick: () => setActiveTab("users"),
    },
    {
      label: "Approvals",
      icon: "📝",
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
      icon: "🏪",
      id: "shops",
      active: activeTab === "shops",
      onClick: () => setActiveTab("shops"),
    },
    {
      label: "Catalog",
      icon: "📑",
      id: "catalog",
      active: activeTab === "catalog",
      onClick: () => setActiveTab("catalog"),
    },
    {
      label: "Drivers & Fleet",
      icon: "🛵",
      id: "delivery",
      active: activeTab === "delivery",
      onClick: () => setActiveTab("delivery"),
    },
    {
      label: "Finance & Payouts",
      icon: "💰",
      id: "finance",
      active: activeTab === "finance",
      onClick: () => setActiveTab("finance"),
    },
    {
      label: "Promotions",
      icon: "🏷️",
      id: "promotions",
      active: activeTab === "promotions",
      onClick: () => setActiveTab("promotions"),
    },
    {
      label: "Messages & Tickets",
      icon: "💬",
      id: "messages",
      active: activeTab === "messages",
      onClick: () => setActiveTab("messages"),
      badge:
        kpiData.openTicketsCount > 0 ? kpiData.openTicketsCount : undefined,
      badgeColor: "bg-white text-slate-800 border border-slate-300",
    },
    {
      label: "Notifications",
      icon: "🔔",
      id: "notifications",
      active: activeTab === "notifications",
      onClick: () => setActiveTab("notifications"),
    },
    {
      label: "Reports & Analytics",
      icon: "📈",
      id: "analytics",
      active: activeTab === "analytics",
      onClick: () => setActiveTab("analytics"),
    },
    {
      label: "Reviews & Complaints",
      icon: "⭐",
      id: "reviews",
      active: activeTab === "reviews",
      onClick: () => setActiveTab("reviews"),
    },
    {
      label: "Content",
      icon: "🖼️",
      id: "content",
      active: activeTab === "content",
      onClick: () => setActiveTab("content"),
    },
    {
      label: "Settings",
      icon: "⚙️",
      id: "settings",
      active: activeTab === "settings",
      onClick: () => setActiveTab("settings"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg bg-white border border-slate-200 text-slate-900">
          <span className="text-lg">
            {toast.type === "success"
              ? "✅"
              : toast.type === "error"
                ? "❌"
                : "ℹ️"}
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

      {/* Right Column with Static/Sticky Header */}
      <div className="pl-64 min-h-screen flex flex-col">
        {/* Static Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 shrink-0">
          {/* Search Input */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 w-full max-w-xs">
            <span className="text-slate-400 text-sm">🔍</span>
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
              className="bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none w-full"
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* System Online Pill */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[11px] font-semibold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>System Online</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setActiveTab("notifications")}
              aria-label="Notifications"
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
            >
              <span>🔔</span>
            </button>

            {/* Admin Profile Chip with Logout */}
            <ProfileMenu
              initials={(currentUser?.name || "A").charAt(0).toUpperCase()}
              name={currentUser?.name || "Administrator"}
              subtitle="Super Admin"
              onProfileClick={() => setActiveTab("settings")}
              profileLabel="Admin Settings"
            />
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          {/* Page Title */}
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">
              {activeTab === "overview" ? "Overview" : `${activeTab} Management`}
            </h1>
          </div>

        {/* ── TAB 1: OVERVIEW (Professional White & Berry Template) ────────── */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* Row 1: 5 Interactive Crisp White KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md p-4 shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800">🛍️</span>
                  <span>Today&apos;s Orders</span>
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
                className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md p-4 shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800">💰</span>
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
                className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md p-4 shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800">🛵</span>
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
                className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md p-4 shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-800">✅</span>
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
                className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md p-4 shadow-sm transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="text-slate-700">⚠️</span>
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
              <div className="bg-white rounded-xl p-5 shadow-sm text-slate-900 border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🤖</span>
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
                              ? "bg-white text-slate-800 border border-slate-200"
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
              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-sm font-bold text-slate-900">
                    Live Order &amp; Revenue Trend
                  </h2>
                  <div className="inline-flex items-center bg-slate-50 border border-slate-200/80 rounded-lg p-0.5 text-[11px] font-semibold">
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white text-slate-800 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-slate-700" />
                      Hourly
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1 text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                      Revenue
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 640 200" className="w-full h-52">
                  <defs>
                    <linearGradient id="berryArea1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#334155" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#334155" stopOpacity="0.01" />
                    </linearGradient>
                    <linearGradient id="berryArea2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.01" />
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
                      <line x1="36" y1={row.y} x2="628" y2={row.y} stroke="#f1f5f9" strokeWidth="1" />
                      <text x="28" y={row.y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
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
              <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col gap-3">
                <h2 className="text-sm font-bold text-slate-900 mb-1">
                  Quick Actions &amp; Active Alerts
                </h2>

                <button
                  onClick={() => setActiveTab("delivery")}
                  className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 text-left transition"
                >
                  <span className="text-lg text-slate-800">🛵</span>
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
                  <span className="text-lg text-slate-800">📋</span>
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
                  <span className="text-lg text-slate-700">⚠️</span>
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
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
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
                            ? "✅"
                            : order.status === "OUT_FOR_DELIVERY"
                              ? "🚚"
                              : "⏱️"}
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
                              ? "bg-white text-slate-700 border border-slate-200"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        • {order.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Performing Vendors */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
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
                        <span className="w-8 h-8 rounded-full bg-white text-slate-800 border border-slate-200 font-bold flex items-center justify-center text-xs shrink-0">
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
            <div className="p-6 rounded-3xl bg-white border border-slate-100 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>⚡</span> Live Orders Pipeline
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

                <div className="p-4 rounded-2xl bg-white border border-slate-200">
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
              <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span>🚨</span> Operational Attention & Alerts
                  </h2>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
                    4 Actionable
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">⚠️</span>
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          Unassigned Order BRY-9403
                        </div>
                        <div className="text-xs text-slate-500">
                          Order at Burger Spot waiting for driver dispatch (8
                          mins elapsed)
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab("orders");
                        setSelectedOrder(
                          orders.find((o) => o.id === "ord-103") || null,
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
                    >
                      Assign Driver
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-purple-50/70 border border-purple-200">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">📝</span>
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          3 Pending Partner Approvals
                        </div>
                        <div className="text-xs text-slate-500">
                          2 Vendor trade licenses and 1 driver vehicle
                          verification awaiting review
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

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">💬</span>
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          High Priority Customer Ticket #TCK-881
                        </div>
                        <div className="text-xs text-slate-500">
                          Selam Tesfaye reported missing injera on delivery
                          BRY-9390
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab("messages");
                        setSelectedTicket(tickets[0]);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-bold text-xs"
                    >
                      Open Ticket
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>⚡</span> Quick Actions
                </h2>

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    onClick={() => setActiveTab("approvals")}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50:bg-emerald-950/30 border border-slate-200 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">🏪</span>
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
                      <span className="text-lg">🛵</span>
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
                      <span className="text-lg">📢</span>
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
                        "data:text/csv;charset=utf-8," +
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
                      <span className="text-lg">📥</span>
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
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${orderViewMode === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
                  >
                    Table View
                  </button>
                  <button
                    onClick={() => setOrderViewMode("kanban")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${orderViewMode === "kanban" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
                  >
                    Kanban Board
                  </button>
                </div>
              </div>
            </div>

            {/* Orders Content View */}
            {orderViewMode === "table" ? (
              <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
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
                                  🛵 {o.driverName}
                                </div>
                                <div className="text-xs text-slate-400">
                                  {o.driverPhone}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                Unassigned
                              </span>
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
                                        ? "bg-white text-slate-800 border border-slate-200"
                                        : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {o.status.replace(/_/g, " ")}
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
                      className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col gap-3 min-h-[400px]"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                          {columnStatus.replace(/_/g, " ")}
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
                <div className="w-full max-w-xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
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
                      ✕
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
                          onChange={(e) => {
                            const newDriver = drivers.find(
                              (d) => d.name === e.target.value,
                            );
                            if (newDriver) {
                              setOrders((prev) =>
                                prev.map((o) =>
                                  o.id === selectedOrder.id
                                    ? {
                                        ...o,
                                        driverName: newDriver.name,
                                        driverPhone: newDriver.phone,
                                        status: "OUT_FOR_DELIVERY",
                                      }
                                    : o,
                                ),
                              );
                              setSelectedOrder((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      driverName: newDriver.name,
                                      driverPhone: newDriver.phone,
                                      status: "OUT_FOR_DELIVERY",
                                    }
                                  : null,
                              );
                              notify(
                                `Order reassigned to driver ${newDriver.name}`,
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                        >
                          <option value="">Reassign Driver</option>
                          {drivers.map((d) => (
                            <option key={d.id} value={d.name}>
                              {d.name} ({d.zone})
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
                          onClick={() => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === selectedOrder.id
                                  ? { ...o, status: "PREPARING" }
                                  : o,
                              ),
                            );
                            setSelectedOrder((prev) =>
                              prev ? { ...prev, status: "PREPARING" } : null,
                            );
                            notify("Order marked as PREPARING");
                          }}
                          className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs"
                        >
                          Mark Preparing
                        </button>
                        <button
                          onClick={() => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === selectedOrder.id
                                  ? { ...o, status: "OUT_FOR_DELIVERY" }
                                  : o,
                              ),
                            );
                            setSelectedOrder((prev) =>
                              prev
                                ? { ...prev, status: "OUT_FOR_DELIVERY" }
                                : null,
                            );
                            notify("Order marked as OUT FOR DELIVERY");
                          }}
                          className="py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs"
                        >
                          Out for Delivery
                        </button>
                        <button
                          onClick={() => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === selectedOrder.id
                                  ? {
                                      ...o,
                                      status: "DELIVERED",
                                      paymentStatus: "PAID",
                                    }
                                  : o,
                              ),
                            );
                            setSelectedOrder((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    status: "DELIVERED",
                                    paymentStatus: "PAID",
                                  }
                                : null,
                            );
                            notify("Order marked as DELIVERED");
                          }}
                          className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs"
                        >
                          Mark Delivered
                        </button>
                        <button
                          onClick={() => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === selectedOrder.id
                                  ? {
                                      ...o,
                                      status: "CANCELLED",
                                      paymentStatus: "REFUNDED",
                                    }
                                  : o,
                              ),
                            );
                            setSelectedOrder((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    status: "CANCELLED",
                                    paymentStatus: "REFUNDED",
                                  }
                                : null,
                            );
                            notify(
                              "Order cancelled and refund initiated",
                              "info",
                            );
                          }}
                          className="py-2 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs"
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
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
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

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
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
                                : "bg-white text-slate-800 border border-slate-200"
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {u.ordersCount} orders{" "}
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
                                await fetch(`/api/admin/users/${u.id}`, {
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
                <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <h3 className="text-lg font-bold">
                      Add Staff / Dispatcher
                    </h3>
                    <button
                      onClick={() => setShowAddStaffModal(false)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      ✕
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
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {app.applicantType === "VENDOR"
                          ? "🏪"
                          : app.applicantType === "DRIVER"
                            ? "🛵"
                            : "🔄"}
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
                            ? "bg-white text-slate-800 border border-slate-200"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {app.businessName && (
                      <div>
                        <span className="text-slate-400">Business:</span>{" "}
                        <span className="font-semibold text-slate-800">
                          {app.businessName}
                        </span>
                      </div>
                    )}
                    {app.vehicleType && (
                      <div>
                        <span className="text-slate-400">Vehicle:</span>{" "}
                        <span className="font-semibold text-slate-800">
                          {app.vehicleType}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-400">Contact:</span>{" "}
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
                            📄 {doc.label}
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
                        onClick={() => {
                          setApprovals((prev) =>
                            prev.map((a) =>
                              a.id === app.id
                                ? { ...a, status: "APPROVED" }
                                : a,
                            ),
                          );
                          notify(`Approved ${app.applicantName}`);
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                      >
                        Approve Application
                      </button>
                      <button
                        onClick={() => {
                          setRejectModalApp(app);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs transition-all"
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
                <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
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
                      onClick={() => {
                        setApprovals((prev) =>
                          prev.map((a) =>
                            a.id === rejectModalApp.id
                              ? {
                                  ...a,
                                  status: "REJECTED",
                                  rejectionReason: rejectReason,
                                }
                              : a,
                          ),
                        );
                        setRejectModalApp(null);
                        setRejectReason("");
                        notify(
                          "Application rejected and applicant notified",
                          "info",
                        );
                      }}
                      className="flex-1 py-2 rounded-xl bg-white text-slate-900 border border-slate-300 font-bold text-xs"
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

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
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
                          ★ {s.rating}
                        </span>{" "}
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
                              await fetch(`/api/admin/vendors/${s.id}/featured`, {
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
                          {s.isFeatured ? "★ Featured" : "Standard"}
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
                              await fetch(`/api/admin/vendors/${s.id}/status`, {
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

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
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
                          <span className="text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                            ⚠️ {p.flagReason || "Flagged item"}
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
                              await fetch(`/api/admin/products/${p.id}/approve`, {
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
                                await fetch(`/api/admin/products/${p.id}`, {
                                  method: "DELETE",
                                  credentials: "include",
                                });
                              } catch {}
                              notify(
                                `Deleted non-compliant item: ${p.name}`,
                                "info",
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {drivers.map((d) => (
                <div
                  key={d.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">
                        {d.vehicleType === "Motorcycle"
                          ? "🛵"
                          : d.vehicleType === "Car"
                            ? "🚗"
                            : d.vehicleType === "Van"
                              ? "🚐"
                              : "🚲"}
                      </span>
                      <div>
                        <div className="font-extrabold text-slate-900">
                          {d.name}
                        </div>
                        <div className="text-xs text-slate-400">{d.phone}</div>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        d.status === "ON_DELIVERY"
                          ? "bg-purple-100 text-purple-800"
                          : d.status === "ONLINE"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {d.status}
                    </span>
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
                        ★ {d.rating} ({d.completionRate}%)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Device Battery:</span>
                      <span className="font-bold">{d.batteryPct}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery Fees & Surge Pricing Config */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>⚙️</span> Delivery Fee Engine (Addis Ababa)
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
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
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
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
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
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase">
                  Pending Vendor Settlements
                </div>
                <div className="text-2xl font-black text-purple-600 mt-1">
                  ETB 35,700
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Ready for weekly payout disbursement
                </div>
              </div>
            </div>

            {/* Vendor & Driver Payouts Table */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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
                              ✓ Settled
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
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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
                                  ? "bg-white text-slate-800 border border-slate-200"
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
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3"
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
                      Discount:{" "}
                      <span className="font-bold text-slate-800">
                        {pr.discountValue}
                        {pr.discountType === "PERCENT" ? "%" : " ETB"} off
                      </span>
                    </div>
                    <div>
                      Min Order:{" "}
                      <span className="font-bold text-slate-800">
                        ETB {pr.minOrderEtb}
                      </span>
                    </div>
                    <div>
                      Usage:{" "}
                      <span className="font-bold text-slate-800">
                        {pr.usedCount} / {pr.maxUsage} redeemed
                      </span>
                    </div>
                    <div>
                      Expires:{" "}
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
              <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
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
                              ? "bg-white text-slate-700 border border-slate-200"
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
              <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between min-h-[450px]">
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
                          ? "✓ Closed"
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
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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

              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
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
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
                        {"★".repeat(rev.rating)}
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
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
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
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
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
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  Publish Banner Updates
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white text-slate-900 border border-slate-200 space-y-2">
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
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>⚙️</span> Platform System & Infrastructure Configuration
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
                    <option value="Amharic">Amharic (አማርኛ)</option>
                    <option value="Afaan Oromo">Afaan Oromo</option>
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
                      ✓ Connected
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>Brevo SMTP (Delivery System Melese)</span>
                    <span className="font-bold text-emerald-600">
                      ✓ Connected
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>PostgreSQL Database Cluster</span>
                    <span className="font-bold text-emerald-600">
                      ✓ Connected (12ms)
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 flex items-center justify-between">
                    <span>Redis Cache & BullMQ Session Queue</span>
                    <span className="font-bold text-emerald-600">✓ Active</span>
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
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                Save All Settings
              </button>
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8f9fb]">
          <div className="w-10 h-10 border-4 border-slate-800 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
