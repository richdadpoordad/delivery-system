import { Request, Response, NextFunction } from 'express';
import * as CartService from './cart.service';

export async function getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cart = await CartService.getCart(req.user!.sub);
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

export async function addToCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await CartService.addToCart({
      ...req.body,
      userId: req.user!.sub,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await CartService.updateCartItem(
      req.user!.sub,
      req.params.productId,
      req.body
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function removeFromCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await CartService.removeFromCart(req.user!.sub, req.params.productId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function clearCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await CartService.clearCart(req.user!.sub);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
