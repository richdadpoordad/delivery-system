import { Request, Response } from 'express';
import { prisma } from '../../config/database';

/**
 * Get customer dashboard statistics
 */
export async function getCustomerDashboard(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    // Fetch all stats in parallel
    const [
      activeOrders,
      pendingOrders,
      deliveredOrders,
      totalSpent,
      cartItems,
      favorites,
      unreadMessages,
      rewardPoints,
    ] = await Promise.all([
      // Active orders (not delivered or cancelled)
      prisma.order.count({
        where: {
          customerId: userId,
          status: {
            in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'],
          },
        },
      }),
      // Pending orders
      prisma.order.count({
        where: {
          customerId: userId,
          status: 'PENDING',
        },
      }),
      // Delivered orders
      prisma.order.count({
        where: {
          customerId: userId,
          status: 'DELIVERED',
        },
      }),
      // Total spent (completed payments)
      prisma.order.aggregate({
        where: {
          customerId: userId,
          paymentStatus: 'COMPLETED',
        },
        _sum: {
          total: true,
        },
      }),
      // Cart items count
      prisma.cartItem.count({
        where: {
          userId,
        },
      }),
      // Favorites count
      prisma.favorite.count({
        where: {
          userId,
        },
      }),
      // Unread notifications
      prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      }),
      // Reward points
      prisma.rewardPoint.findUnique({
        where: {
          userId,
        },
        select: {
          balance: true,
        },
      }),
    ]);

    res.json({
      success: true,
      stats: {
        activeOrders,
        pendingOrders,
        deliveredOrders,
        totalSpent: totalSpent._sum.total || 0,
        cartItems,
        favorites,
        unreadMessages,
        rewardPoints: rewardPoints?.balance || 0,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get customer recent orders
 */
export async function getCustomerOrders(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { limit = '10', status } = req.query;

    const where: any = {
      customerId: userId,
    };

    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                imageUrl: true,
              },
            },
          },
        },
        vendor: {
          select: {
            storeName: true,
            logoUrl: true,
          },
        },
        driver: {
          select: {
            user: {
              select: {
                fullName: true,
                phone: true,
              },
            },
          },
        },
        address: true,
        payment: true,
      },
      orderBy: {
        placedAt: 'desc',
      },
      take: parseInt(limit as string),
    });

    res.json({
      success: true,
      orders,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get customer cart
 */
export async function getCustomerCart(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const cartItems = await prisma.cartItem.findMany({
      where: {
        userId,
      },
      include: {
        product: {
          include: {
            vendor: {
              select: {
                id: true,
                storeName: true,
                logoUrl: true,
                deliveryFee: true,
                minOrderAmount: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Group items by vendor
    const groupedCart = cartItems.reduce((acc: any, item) => {
      const vendorId = item.product.vendorId;
      if (!acc[vendorId]) {
        acc[vendorId] = {
          vendor: item.product.vendor,
          items: [],
          subtotal: 0,
        };
      }
      acc[vendorId].items.push(item);
      acc[vendorId].subtotal += (item.product.discountPrice || item.product.price) * item.qty;
      return acc;
    }, {});

    res.json({
      success: true,
      cart: Object.values(groupedCart),
      totalItems: cartItems.length,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Add item to cart
 */
export async function addToCart(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId, qty = 1, note } = req.body;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, isAvailable: true },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    if (!product.isAvailable) {
      return res.status(400).json({
        success: false,
        error: 'Product is not available',
      });
    }

    // Upsert cart item
    const cartItem = await prisma.cartItem.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      update: {
        qty,
        note,
      },
      create: {
        userId,
        productId,
        qty,
        note,
      },
      include: {
        product: true,
      },
    });

    res.json({
      success: true,
      cartItem,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Update cart item quantity
 */
export async function updateCartItem(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { itemId } = req.params;
    const { qty } = req.body;

    if (qty <= 0) {
      // Remove item if quantity is 0
      await prisma.cartItem.delete({
        where: {
          id: itemId,
          userId, // Ensure user owns this cart item
        },
      });

      return res.json({
        success: true,
        message: 'Item removed from cart',
      });
    }

    const cartItem = await prisma.cartItem.update({
      where: {
        id: itemId,
        userId,
      },
      data: {
        qty,
      },
      include: {
        product: true,
      },
    });

    res.json({
      success: true,
      cartItem,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Remove item from cart
 */
export async function removeFromCart(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { itemId } = req.params;

    await prisma.cartItem.delete({
      where: {
        id: itemId,
        userId,
      },
    });

    res.json({
      success: true,
      message: 'Item removed from cart',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Clear cart
 */
export async function clearCart(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    await prisma.cartItem.deleteMany({
      where: {
        userId,
      },
    });

    res.json({
      success: true,
      message: 'Cart cleared',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get customer favorites
 */
export async function getCustomerFavorites(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const favorites = await prisma.favorite.findMany({
      where: {
        userId,
      },
      include: {
        product: {
          include: {
            vendor: {
              select: {
                storeName: true,
                logoUrl: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      favorites,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Toggle favorite
 */
export async function toggleFavorite(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { productId } = req.body;

    // Check if already favorited
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (existing) {
      // Remove from favorites
      await prisma.favorite.delete({
        where: {
          userId_productId: {
            userId,
            productId,
          },
        },
      });

      return res.json({
        success: true,
        message: 'Removed from favorites',
        isFavorite: false,
      });
    } else {
      // Add to favorites
      await prisma.favorite.create({
        data: {
          userId,
          productId,
        },
      });

      return res.json({
        success: true,
        message: 'Added to favorites',
        isFavorite: true,
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get customer addresses
 */
export async function getCustomerAddresses(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;

    const addresses = await prisma.address.findMany({
      where: {
        userId,
      },
      orderBy: {
        isDefault: 'desc',
      },
    });

    res.json({
      success: true,
      addresses,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Add customer address
 */
export async function addCustomerAddress(req: Request, res: Response) {
  try {
    const userId = req.user!.sub;
    const { label, line1, line2, city, subCity, woreda, latitude, longitude, isDefault } = req.body;

    // If setting as default, unset all other default addresses
    if (isDefault) {
      await prisma.address.updateMany({
        where: {
          userId,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId,
        label,
        line1,
        line2,
        city,
        subCity,
        woreda,
        latitude,
        longitude,
        isDefault: isDefault || false,
      },
    });

    res.json({
      success: true,
      address,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
