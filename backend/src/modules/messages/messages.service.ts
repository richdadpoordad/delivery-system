import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

const STAFF_ROLES = new Set(['ADMIN', 'ADMINISTRATOR', 'DISPATCHER']);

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

async function assertAccess(conversationId: string, userId: string, role: string) {
  if (isStaff(role)) return;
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
  await backfillThreads(userId, role);

  const conversations = await prisma.conversation.findMany({
    where: isStaff(role) ? {} : { participants: { some: { userId } } },
    include: conversationInclude,
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });

  return conversations.map((c) => shapeConversation(c, userId));
}

export async function getConversation(conversationId: string, userId: string, role: string) {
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

  if (isStaff(role)) {
    await prisma.conversationParticipant.upsert({
      where: { conversationId_userId: { conversationId, userId } },
      create: { conversationId, userId, lastReadAt: new Date() },
      update: { lastReadAt: new Date() },
    });
  } else {
    await prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date() },
    });
  }

  return {
    id: conversation.id,
    kind: conversation.kind,
    orderId: conversation.orderId,
    subject: conversation.subject,
    participants: conversation.participants.map((p) => ({
      userId: p.userId,
      name: displayName(p.user),
      role: p.user.role,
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
  const text = body.trim();
  if (!text) throw new AppError(400, 'Message cannot be empty');
  if (text.length > 2000) throw new AppError(400, 'Message is too long');

  await assertAccess(conversationId, userId, role);

  if (isStaff(role)) {
    await prisma.conversationParticipant.upsert({
      where: { conversationId_userId: { conversationId, userId } },
      create: { conversationId, userId },
      update: {},
    });
  }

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
