import { prisma } from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';

export interface AddToCartInput {
  userId: string;
  productId: string;
  quantity: number;
  note?: string;
}

export interface UpdateCartItemInput {
  quantity: number;
  note?: string;
}

export async function getCart(userId: string) {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          vendor: { select: { id: true, storeName: true, logoUrl: true } },
          category: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Group by vendor for checkout experience
  const groupedByVendor = cartItems.reduce((acc, item) => {
    const vendorId = item.product.vendorId;
    if (!acc[vendorId]) {
      acc[vendorId] = {
        vendor: item.product.vendor,
        items: [],
        subtotal: 0,
      };
    }
    acc[vendorId].items.push(item);
    acc[vendorId].subtotal += item.product.price * item.qty;
    return acc;
  }, {} as Record<string, any>);

  const total = Object.values(groupedByVendor).reduce((sum: number, group: any) => sum + group.subtotal, 0);

  return {
    items: cartItems,
    groupedByVendor: Object.values(groupedByVendor),
    total,
    item_count: cartItems.length,
  };
}

export async function addToCart(input: AddToCartInput) {
  // Validate product exists and is available
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    include: { vendor: true },
  });

  if (!product) throw new AppError(404, 'Product not found');
  if (!product.isAvailable) throw new AppError(400, 'Product is currently unavailable');

  // Check stock if inventory is implemented
  if ((product as any).stock !== undefined && (product as any).stock < input.quantity) {
    throw new AppError(400, `Only ${(product as any).stock} items available`);
  }

  // Upsert cart item
  const cartItem = await prisma.cartItem.upsert({
    where: {
      userId_productId: {
        userId: input.userId,
        productId: input.productId,
      },
    },
    update: {
      qty: { increment: input.quantity },
      note: input.note,
    },
    create: {
      userId: input.userId,
      productId: input.productId,
      qty: input.quantity,
      note: input.note,
    },
    include: { product: true },
  });

  return cartItem;
}

export async function updateCartItem(userId: string, productId: string, input: UpdateCartItemInput) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (!cartItem) throw new AppError(404, 'Cart item not found');

  if (input.quantity <= 0) {
    // Remove item if quantity is 0 or negative
    await prisma.cartItem.delete({
      where: { userId_productId: { userId, productId } },
    });
    return { message: 'Item removed from cart' };
  }

  const updated = await prisma.cartItem.update({
    where: { userId_productId: { userId, productId } },
    data: { qty: input.quantity, note: input.note },
    include: { product: true },
  });

  return updated;
}

export async function removeFromCart(userId: string, productId: string) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (!cartItem) throw new AppError(404, 'Cart item not found');

  await prisma.cartItem.delete({
    where: { userId_productId: { userId, productId } },
  });

  return { message: 'Item removed from cart' };
}

export async function clearCart(userId: string) {
  await prisma.cartItem.deleteMany({ where: { userId } });
  return { message: 'Cart cleared' };
}
