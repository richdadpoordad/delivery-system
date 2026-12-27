import { Request, Response, NextFunction } from 'express';
import * as MpesaService from './mpesa.service';

export async function initiateStkPush(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await MpesaService.initiateStkPush(
      {
        orderId: String(req.body?.orderId || ''),
        phone: String(req.body?.phone || ''),
      },
      req.user!.sub,
      req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function darajaCallback(req: Request, res: Response, next: NextFunction) {
  try {
    const secret = String(req.params.secret || req.query.secret || '');
    await MpesaService.handleDarajaCallback(req.body, secret);
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (err) {
    next(err);
  }
}

export async function getPaymentStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const status = await MpesaService.getMpesaOrderPaymentStatus(
      req.params.orderId,
      req.user!.sub,
      req.user!.role,
    );
    res.json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
}
