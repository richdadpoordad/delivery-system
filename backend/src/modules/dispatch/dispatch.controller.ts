import { Request, Response, NextFunction } from 'express';
import * as DispatchService from './dispatch.service';

export async function findNearbyDrivers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { lat, lng, radius = 5, vehicleType } = req.query;
    
    if (!lat || !lng) {
      res.status(400).json({ message: 'Missing lat or lng parameters' });
      return;
    }

    const drivers = await DispatchService.findNearbyDrivers({
      vendorLat: parseFloat(lat as string),
      vendorLng: parseFloat(lng as string),
      radiusKm: parseFloat(radius as string),
      vehicleType: vehicleType as string,
    });

    res.json({ success: true, data: drivers });
  } catch (err) {
    next(err);
  }
}

export async function assignDriver(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderId, driverId } = req.body;
    const order = await DispatchService.assignDriverToOrder(orderId, driverId);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function offerOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderId, driverId } = req.body;
    const offer = await DispatchService.offerOrderToDriver(orderId, driverId);
    res.json({ success: true, data: offer });
  } catch (err) {
    next(err);
  }
}

export async function acceptOffer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderId } = req.body;
    const order = await DispatchService.driverAcceptOffer(orderId, req.user!.sub);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function rejectOffer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { orderId } = req.body;
    const result = await DispatchService.driverRejectOffer(orderId, req.user!.sub);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
