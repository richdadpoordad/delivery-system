import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { publishRealtime } from '../../lib/realtime';

const STAFF_ROLES = new Set(['ADMIN', 'ADMINISTRATOR', 'DISPATCHER']);

const presenceByUser = new Map<string, number>(); // userId -> lastSeen ms
const ONLINE_WINDOW_MS = 2 * 60 * 1000;

export function markUserPresence(userId: string) {
  if (userId) presenceByUser.set(userId, Date.now());
}

export function isUserOnline(userId: string) {
  const ts = presenceByUser.get(userId);
  return !!ts && Date.now() - ts <= ONLINE_WINDOW_MS;
}

function isStaff(role: string) {
  return STAFF_ROLES.has(String(role || '').toUpperCase());
}

function displayName(user?: { fullName?: string | null; name?: string | null; role?: string | null } | null) {
  return user?.fullName || user?.name || user?.role || 'User';
}

export async function ensureOrderThread(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      vendor: { select: { userId: true, storeName: true } },
      driver: { select: { userId: true } },
    },
  });
  if (!order) return null;

  const subject = `Order ${order.id.slice(0, 8).toUpperCase()} · ${order.vendor.storeName}`;
  const conversation = await prisma.conversation.upsert({
    where: { orderId },
    create: { kind: 'ORDER', orderId, subject },
    update: { subject },
  });

  const userIds = [order.customerId, order.vendor.userId];
  if (order.driver?.userId) userIds.push(order.driver.userId);

  for (const userId of userIds) {
    await prisma.conversationParticipant.upsert({
      where: { conversationId_userId: { conversationId: conversation.id, userId } },
      create: { conversationId: conversation.id, userId },
      update: {},
    });
  }

  return conversation;
}

async function backfillThreads(userId: string, role: string) {
  if (isStaff(role)) {
    const recent = await prisma.order.findMany({
      orderBy: { placedAt: 'desc' },
      take: 25,
      select: { id: true },
    });
    for (const order of recent) {
      await ensureOrderThread(order.id);
    }
    return;
  }

  const [vendor, driver] = await Promise.all([
    prisma.vendor.findUnique({ where: { userId }, select: { id: true } }),
    prisma.driver.findUnique({ where: { userId }, select: { id: true } }),
  ]);

  const or: Array<Record<string, string>> = [{ customerId: userId }];
  if (vendor) or.push({ vendorId: vendor.id });
  if (driver) or.push({ driverId: driver.id });

  const orders = await prisma.order.findMany({
    where: { OR: or },
    orderBy: { placedAt: 'desc' },
    take: 25,
    select: { id: true },
  });
  for (const order of orders) {
    await ensureOrderThread(order.id);
  }
}

async function assertAccess(conversationId: string, userId: string, _role: string) {
  const member = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
  });
  if (!member) throw new AppError(403, 'You are not part of this conversation');
}

function shapeConversation(
  conversation: {
    id: string;
    kind: string;
    orderId: string | null;
    subject: string | null;
    updatedAt: Date;
    participants: Array<{
      userId: string;
      lastReadAt: Date | null;
      user: { id: string; fullName: string | null; name: string | null; role: string };
    }>;
    messages: Array<{ id: string; body: string; senderId: string; createdAt: Date }>;
  },
  viewerId: string,
) {
  const mine = conversation.participants.find((p) => p.userId === viewerId);
  const lastRead = mine?.lastReadAt ?? new Date(0);
  const last = conversation.messages[0] || null;
  return {
    id: conversation.id,
    kind: conversation.kind,
    orderId: conversation.orderId,
    subject: conversation.subject,
    updatedAt: conversation.updatedAt,
    participants: conversation.participants.map((p) => ({
      userId: p.userId,
      name: displayName(p.user),
      role: p.user.role,
      online: isUserOnline(p.userId),
    })),
    lastMessage: last
      ? { id: last.id, body: last.body, senderId: last.senderId, createdAt: last.createdAt }
      : null,
    unread: conversation.messages.filter((m) => m.senderId !== viewerId && m.createdAt > lastRead).length,
  };
}

const conversationInclude = {
  participants: {
    include: {
      user: { select: { id: true, fullName: true, name: true, role: true } },
    },
  },
  messages: { orderBy: { createdAt: 'desc' as const }, take: 40 },
};

export async function listConversations(userId: string, role: string) {
  markUserPresence(userId);
  await backfillThreads(userId, role);

  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId } } },
    include: conversationInclude,
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });

  return conversations.map((c) => shapeConversation(c, userId));
}

export async function getConversation(conversationId: string, userId: string, role: string) {
  markUserPresence(userId);
  await assertAccess(conversationId, userId, role);
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      participants: {
        include: { user: { select: { id: true, fullName: true, name: true, role: true } } },
      },
      messages: {
        orderBy: { createdAt: 'asc' },
        include: { sender: { select: { fullName: true, name: true, role: true } } },
      },
    },
  });
  if (!conversation) throw new AppError(404, 'Conversation not found');

  await prisma.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId } },
    data: { lastReadAt: new Date() },
  });

  return {
    id: conversation.id,
    kind: conversation.kind,
    orderId: conversation.orderId,
    subject: conversation.subject,
    participants: conversation.participants.map((p) => ({
      userId: p.userId,
      name: displayName(p.user),
      role: p.user.role,
      online: isUserOnline(p.userId),
    })),
    messages: conversation.messages.map((m) => ({
      id: m.id,
      body: m.body,
      senderId: m.senderId,
      senderName: displayName(m.sender),
      senderRole: m.sender.role,
      mine: m.senderId === userId,
      createdAt: m.createdAt,
    })),
  };
}

export async function sendMessage(conversationId: string, userId: string, role: string, body: string) {
  markUserPresence(userId);
  const text = body.trim();
  if (!text) throw new AppError(400, 'Message cannot be empty');
  if (text.length > 2000) throw new AppError(400, 'Message is too long');

  await assertAccess(conversationId, userId, role);

  const message = await prisma.chatMessage.create({
    data: { conversationId, senderId: userId, body: text },
    include: { sender: { select: { fullName: true, name: true, role: true } } },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  const others = await prisma.conversationParticipant.findMany({
    where: { conversationId, userId: { not: userId } },
    select: { userId: true },
  });

  const senderName = displayName(message.sender);
  if (others.length) {
    await prisma.notification.createMany({
      data: others.map((p) => ({
        userId: p.userId,
        type: 'SUPPORT' as const,
        title: `New message from ${senderName}`,
        body: text.slice(0, 180),
        data: { conversationId },
      })),
    });
    for (const p of others) {
      publishRealtime({ type: 'notification.new', userId: p.userId, data: { conversationId } });
      publishRealtime({ type: 'message.new', userId: p.userId, data: { conversationId, senderId: userId, senderName } });
    }
  }

  return {
    id: message.id,
    body: message.body,
    senderId: message.senderId,
    senderName,
    senderRole: message.sender.role,
    mine: true,
    createdAt: message.createdAt,
  };
}

export async function openOrderConversation(orderId: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      vendor: { select: { userId: true } },
      driver: { select: { userId: true } },
    },
  });
  if (!order) throw new AppError(404, 'Order not found');

  const allowed =
    isStaff(role) ||
    order.customerId === userId ||
    order.vendor.userId === userId ||
    order.driver?.userId === userId;
  if (!allowed) throw new AppError(403, 'You cannot message this order');

  const conversation = await ensureOrderThread(orderId);
  if (!conversation) throw new AppError(404, 'Order not found');
  return getConversation(conversation.id, userId, role);
}

export async function openSupportConversation(userId: string, role: string, subject?: string) {
  const existing = await prisma.conversation.findFirst({
    where: {
      kind: 'SUPPORT',
      participants: { some: { userId } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const conversation =
    existing ||
    (await prisma.conversation.create({
      data: {
        kind: 'SUPPORT',
        subject: subject?.trim() || 'Berry Support',
        participants: { create: { userId } },
      },
    }));

  return getConversation(conversation.id, userId, role);
}

export async function searchUsersForMessaging(query: string, viewerId: string, _role: string) {
  markUserPresence(viewerId);
  const q = String(query || '').trim();
  if (q.length < 1) return [];

  const users = await prisma.user.findMany({
    where: {
      id: { not: viewerId },
      status: 'ACTIVE' as any,
      OR: [
        { fullName: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { role: { equals: q.toUpperCase() as any } },
      ],
    },
    select: { id: true, fullName: true, name: true, role: true, email: true, phone: true },
    take: 10,
    orderBy: { createdAt: 'desc' },
  });

  return users.map((u) => ({
    id: u.id,
    name: displayName(u),
    role: u.role,
    email: u.email,
    online: isUserOnline(u.id),
  }));
}

export async function openDirectConversation(targetUserId: string, viewerId: string, role: string) {
  markUserPresence(viewerId);
  if (!targetUserId) throw new AppError(400, 'Target user is required');
  if (targetUserId === viewerId) throw new AppError(400, 'You cannot message yourself');

  const target = await prisma.user.findUnique({ where: { id: targetUserId }, select: { id: true, fullName: true, name: true, role: true, status: true } });
  if (!target) throw new AppError(404, 'User not found');

  // Find existing DIRECT conversation with exactly these two participants
  const existing = await prisma.conversation.findFirst({
    where: {
      kind: 'DIRECT',
      AND: [
        { participants: { some: { userId: viewerId } } },
        { participants: { some: { userId: targetUserId } } },
      ],
    },
    include: { participants: { select: { userId: true } } },
    orderBy: { updatedAt: 'desc' },
  });

  const exact = existing && existing.participants.length === 2 ? existing : null;

  const conversation = exact || await prisma.conversation.create({
    data: {
      kind: 'DIRECT',
      subject: `Chat: ${displayName(target)}`,
      participants: {
        create: [{ userId: viewerId }, { userId: targetUserId }],
      },
    },
  });

  // ensure both participants exist (idempotent)
  for (const uid of [viewerId, targetUserId]) {
    await prisma.conversationParticipant.upsert({
      where: { conversationId_userId: { conversationId: conversation.id, userId: uid } },
      create: { conversationId: conversation.id, userId: uid },
      update: {},
    });
  }

  return getConversation(conversation.id, viewerId, role);
}



export async function listOnlineUsers(viewerId: string) {
  markUserPresence(viewerId);
  const ids = Array.from(presenceByUser.entries())
    .filter(([id, ts]) => id !== viewerId && Date.now() - ts <= ONLINE_WINDOW_MS)
    .sort((a,b)=>b[1]-a[1])
    .slice(0, 30)
    .map(([id]) => id);
  if (ids.length === 0) return [];
  const users = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, fullName: true, name: true, role: true } });
  const byId = new Map(users.map(u => [u.id, u]));
  return ids.map(id => byId.get(id)).filter(Boolean).map((u:any)=>({ id:u.id, name:displayName(u), role:u.role, online:true }));
}


export async function getUnreadCount(userId: string, role: string) {
  markUserPresence(userId);
  await backfillThreads(userId, role);
  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId } } },
    include: {
      participants: { where: { userId }, select: { lastReadAt: true } },
      messages: { select: { senderId: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 20 },
    },
    take: 50,
  });
  let count = 0;
  for (const c of conversations) {
    const lastRead = c.participants[0]?.lastReadAt ?? new Date(0);
    count += c.messages.filter((m) => m.senderId !== userId && m.createdAt > lastRead).length;
  }
  return count;
}
