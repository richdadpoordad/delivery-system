import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import express from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';

const router = Router();

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const CLOUDINARY_FOLDER = 'berry-delivery';

function detectImageMime(buf: Buffer): string | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buf.length >= 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

/**
 * POST /api/uploads/image
 * Requires authentication. Accepts JSON `{ file: "data:image/png;base64,..." }`
 * Validates JPG/PNG/WebP MIME type + magic bytes and 5 MB max size.
 * Uploads to Cloudinary folder "berry-delivery".
 */
router.post(
  '/image',
  authenticate,
  express.json({ limit: '8mb' }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { file } = req.body as { file?: string };
      if (!file || typeof file !== 'string') {
        throw new AppError(400, 'Image data URI (`file`) is required.');
      }

      const match = file.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        throw new AppError(400, 'Invalid image format. Only JPG, PNG, and WebP base64 data URIs are allowed.');
      }

      const declaredMime = match[1];
      const buffer = Buffer.from(match[2], 'base64');

      if (buffer.length === 0 || buffer.length > MAX_BYTES) {
        throw new AppError(400, 'Image size must be between 1 byte and 5 MB.');
      }

      const actualMime = detectImageMime(buffer);
      if (!actualMime || !ALLOWED_MIME_TYPES.has(actualMime) || actualMime !== declaredMime) {
        throw new AppError(400, 'Uploaded file content does not match an allowed image type (JPG, PNG, WebP).');
      }

      if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
        throw new AppError(500, 'Cloudinary upload is not configured on the server.');
      }

      const timestamp = Math.floor(Date.now() / 1000).toString();
      const signaturePayload = `folder=${CLOUDINARY_FOLDER}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
      const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

      const form = new URLSearchParams();
      form.append('file', file);
      form.append('folder', CLOUDINARY_FOLDER);
      form.append('timestamp', timestamp);
      form.append('api_key', env.CLOUDINARY_API_KEY);
      form.append('signature', signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}/image/upload`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        }
      );

      const uploadJson = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
        format?: string;
        bytes?: number;
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploadJson.secure_url) {
        throw new AppError(502, uploadJson.error?.message || 'Cloudinary upload failed.');
      }

      res.status(201).json({
        success: true,
        data: {
          url: uploadJson.secure_url,
          publicId: uploadJson.public_id,
          format: uploadJson.format,
          bytes: uploadJson.bytes,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
