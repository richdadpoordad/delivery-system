import { Request, Response, NextFunction } from 'express';
import * as Service from './vendor-personal-info.service';
import { AppError } from '../../middlewares/errorHandler';

function currentUserId(req: Request): string {
  const id = req.user?.sub;
  if (!id) throw new AppError(401, 'Authentication required.');
  return id;
}

/** GET /api/vendor/personal-info — the signed-in vendor's own record. */
export async function getMine(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const info = await Service.getPersonalInfo(currentUserId(req));
    res.status(200).json({
      success: true,
      status: info?.status ?? 'NOT_SUBMITTED',
      data: info,
    });
  } catch (err) {
    next(err);
  }
}

/** GET /api/vendor/personal-info/status — lightweight gate for the dashboard. */
export async function getStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const status = await Service.getPersonalInfoStatus(currentUserId(req));
    res.status(200).json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
}

/** POST /api/vendor/personal-info — validate, encrypt and persist the record. */
export async function submit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const validation = Service.validateSubmission(req.body);
    if (!validation.ok) {
      res.status(422).json({
        success: false,
        message: 'Some details need attention before we can save this.',
        errors: validation.errors,
      });
      return;
    }

    const data = await Service.submitPersonalInfo(currentUserId(req), validation.data);
    res.status(201).json({
      success: true,
      message: 'Vendor information saved.',
      data,
      redirectTo: '/dashboard/vendor',
    });
  } catch (err) {
    next(err);
  }
}

export async function sendPhoneOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await Service.sendPhoneVerification(currentUserId(req), req.body?.phone);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function verifyPhoneOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await Service.verifyPhoneVerification(
      currentUserId(req),
      req.body?.phone,
      req.body?.code,
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function sendEmailOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await Service.sendEmailVerification(currentUserId(req), req.body?.email);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmailOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await Service.verifyEmailVerification(
      currentUserId(req),
      req.body?.email,
      req.body?.code,
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

function sendPrivateImage(res: Response, buffer: Buffer, contentType: string): void {
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.send(buffer);
}

/** GET /api/vendor/personal-info/id/:side — the vendor's own ID scan. */
export async function getIdDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const side = req.params.side === 'back' ? 'back' : 'front';
    const { buffer, contentType } = await Service.readIdDocument(currentUserId(req), side);
    sendPrivateImage(res, buffer, contentType);
  } catch (err) {
    next(err);
  }
}

// ── Admin-only access ────────────────────────────────────────────────────────

/** GET /api/admin/vendors/:userId/personal-info */
export async function getForAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await Service.getPersonalInfoForAdmin(req.params.userId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/** GET /api/admin/vendors/:userId/personal-info/id/:side */
export async function getIdDocumentForAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const side = req.params.side === 'back' ? 'back' : 'front';
    const { buffer, contentType } = await Service.readIdDocument(req.params.userId, side);
    sendPrivateImage(res, buffer, contentType);
  } catch (err) {
    next(err);
  }
}
