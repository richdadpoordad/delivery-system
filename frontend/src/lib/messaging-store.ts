"use client";

export type DashboardRole = "customer" | "vendor" | "driver" | "admin";

export interface CrossMessage {
  id: string;
  senderRole: DashboardRole;
  senderName: string;
  text: string;
  time: string;
}

export interface CrossChannel {
  id: string;
  participants: DashboardRole[];
  titleByRole: Partial<Record<DashboardRole, string>>;
  subtitleByRole: Partial<Record<DashboardRole, string>>;
  orderRef: string;
  avatarByRole: Partial<Record<DashboardRole, string>>;
  unreadFor: Partial<Record<DashboardRole, number>>;
  messages: CrossMessage[];
}

const STORAGE_KEY = "berry_cross_dashboard_threads_v1";

const initialChannels: CrossChannel[] = [
  {
    id: "chan-cust-vendor",
    participants: ["customer", "vendor"],
    titleByRole: {
      customer: "Berry Burger & Cafe (Vendor)",
      vendor: "Customer • Order #BRY-9042",
    },
    subtitleByRole: {
      customer: "Vendor",
      vendor: "Customer",
    },
    orderRef: "#BRY-9042",
    avatarByRole: { customer: "BB", vendor: "CU" },
    unreadFor: { vendor: 1, customer: 0 },
    messages: [
      {
        id: "cm-1",
        senderRole: "customer",
        senderName: "Customer",
        text: "Hi! Can you please make sure the fries have extra ketchup?",
        time: "12:41 PM",
      },
      {
        id: "cm-2",
        senderRole: "vendor",
        senderName: "Berry Burger & Cafe",
        text: "Of course! We added extra ketchup packets to your bag.",
        time: "12:43 PM",
      },
      {
        id: "cm-3",
        senderRole: "customer",
        senderName: "Customer",
        text: "Thank you so much! Is the order almost ready?",
        time: "12:48 PM",
      },
    ],
  },
  {
    id: "chan-cust-driver",
    participants: ["customer", "driver"],
    titleByRole: {
      customer: "Assigned Driver (Delivery)",
      driver: "Customer • Order #BRY-8924",
    },
    subtitleByRole: {
      customer: "Driver",
      driver: "Customer",
    },
    orderRef: "#BRY-8924",
    avatarByRole: { customer: "DR", driver: "CU" },
    unreadFor: { customer: 1, driver: 0 },
    messages: [
      {
        id: "cm-4",
        senderRole: "driver",
        senderName: "Driver",
        text: "I have picked up your order from Berry Burger & Cafe and am heading to Bole Medhanialem.",
        time: "12:50 PM",
      },
    ],
  },
  {
    id: "chan-vendor-driver",
    participants: ["vendor", "driver"],
    titleByRole: {
      vendor: "Assigned Driver (Pickup)",
      driver: "Berry Burger & Cafe (Pickup)",
    },
    subtitleByRole: {
      vendor: "Driver",
      driver: "Vendor",
    },
    orderRef: "#BRY-8924",
    avatarByRole: { vendor: "DR", driver: "BB" },
    unreadFor: { vendor: 1, driver: 1 },
    messages: [
      {
        id: "cm-5",
        senderRole: "driver",
        senderName: "Driver",
        text: "I have arrived outside Bole Branch for pickup #BRY-8924.",
        time: "12:45 PM",
      },
      {
        id: "cm-6",
        senderRole: "vendor",
        senderName: "Berry Burger & Cafe",
        text: "Order #BRY-8924 is packed and ready at counter #2.",
        time: "12:46 PM",
      },
    ],
  },
  {
    id: "chan-cust-admin",
    participants: ["customer", "admin"],
    titleByRole: {
      customer: "Berry Support & Admin",
      admin: "Customer Support #TCK-881",
    },
    subtitleByRole: {
      customer: "Support",
      admin: "Customer",
    },
    orderRef: "Ticket #TCK-881",
    avatarByRole: { customer: "AD", admin: "CU" },
    unreadFor: { admin: 1, customer: 0 },
    messages: [
      {
        id: "cm-7",
        senderRole: "customer",
        senderName: "Customer",
        text: "Hi Support, I applied promo code BERRY25 — can you confirm it is active on my account?",
        time: "11:20 AM",
      },
    ],
  },
  {
    id: "chan-vendor-admin",
    participants: ["vendor", "admin"],
    titleByRole: {
      vendor: "Berry Partner Support",
      admin: "Vendor Support #SUP-219",
    },
    subtitleByRole: {
      vendor: "Support",
      admin: "Vendor",
    },
    orderRef: "Ticket #SUP-219",
    avatarByRole: { vendor: "AD", admin: "VN" },
    unreadFor: { vendor: 0, admin: 0 },
    messages: [
      {
        id: "cm-8",
        senderRole: "admin",
        senderName: "Platform Admin",
        text: "Your weekly payout of ETB 18,450 has been scheduled for Friday.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "chan-driver-admin",
    participants: ["driver", "admin"],
    titleByRole: {
      driver: "Dispatch & Admin Support",
      admin: "Driver Support #DRV-104",
    },
    subtitleByRole: {
      driver: "Support",
      admin: "Driver",
    },
    orderRef: "Ticket #DRV-104",
    avatarByRole: { driver: "AD", admin: "DR" },
    unreadFor: { driver: 0, admin: 0 },
    messages: [
      {
        id: "cm-9",
        senderRole: "admin",
        senderName: "Platform Admin",
        text: "Bole peak-hour bonus (+ETB 25/delivery) is active until 9:00 PM.",
        time: "Today",
      },
    ],
  },
];

function emitMessagesUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("berry:messages-updated"));
  }
}

export function getAllChannels(): CrossChannel[] {
  if (typeof window === "undefined") return initialChannels;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialChannels));
      return initialChannels;
    }
    return JSON.parse(raw);
  } catch {
    return initialChannels;
  }
}

export function getChannelsForRole(role: DashboardRole): CrossChannel[] {
  return getAllChannels().filter((ch) => ch.participants.includes(role));
}

export function sendChannelMessage(
  channelId: string,
  senderRole: DashboardRole,
  senderName: string,
  text: string,
): CrossChannel[] {
  const clean = text.trim();
  if (!clean) return getAllChannels();

  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const channels = getAllChannels().map((ch) => {
    if (ch.id !== channelId) return ch;
    const nextUnread = { ...ch.unreadFor };
    for (const p of ch.participants) {
      if (p === senderRole) {
        nextUnread[p] = 0;
      } else {
        nextUnread[p] = (nextUnread[p] || 0) + 1;
      }
    }
    return {
      ...ch,
      unreadFor: nextUnread,
      messages: [
        ...ch.messages,
        {
          id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          senderRole,
          senderName: senderName || senderRole,
          text: clean,
          time: now,
        },
      ],
    };
  });

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(channels));
    emitMessagesUpdated();
  }
  return channels;
}

export function markChannelRead(channelId: string, role: DashboardRole): CrossChannel[] {
  const channels = getAllChannels().map((ch) => {
    if (ch.id !== channelId) return ch;
    return {
      ...ch,
      unreadFor: { ...ch.unreadFor, [role]: 0 },
    };
  });
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(channels));
    emitMessagesUpdated();
  }
  return channels;
}
