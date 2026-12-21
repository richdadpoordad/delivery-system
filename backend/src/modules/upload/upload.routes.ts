import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';

const router = Router();

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const CLOUDINARY_FOLDER = 'berry-delivery';
const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', CLOUDINARY_FOLDER);

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/tiff': 'tiff',
  'image/x-icon': 'ico',
};

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  heic: 'image/heic',
  heif: 'image/heif',
  tiff: 'image/tiff',
  ico: 'image/x-icon',
};

function saveLocalImage(buffer: Buffer, mimeType: string) {
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  const ext = MIME_TO_EXT[mimeType.toLowerCase()] || 'png';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
  fs.writeFileSync(fullPath, buffer);
  return {
    url: `/api/uploads/file/${filename}`,
    publicId: `${CLOUDINARY_FOLDER}/${filename}`,
    format: ext,
    bytes: buffer.length,
  };
}

/**
 * GET /api/uploads/file/:filename
 * Serves locally stored uploaded images when Cloudinary is unavailable.
 */
router.get('/file/:filename', (req: Request, res: Response, next: NextFunction) => {
  try {
    const safeName = path.basename(req.params.filename || '');
    if (!safeName || safeName !== req.params.filename) {
      throw new AppError(400, 'Invalid filename');
    }
    const fullPath = path.join(LOCAL_UPLOAD_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      throw new AppError(404, 'Image not found');
    }
    const ext = path.extname(safeName).replace('.', '').toLowerCase();
    res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(fullPath);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/uploads/image
 * Requires authentication. Accepts JSON `{ file: "data:image/...;base64,..." }`
 * Validates image MIME type and 5 MB max size.
 * Uploads to Cloudinary folder "berry-delivery" with automatic local fallback
 * if Cloudinary credentials are missing or invalid.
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

      const match = file.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        throw new AppError(400, 'Invalid image format. Please provide a valid base64 image data URI.');
      }

      const declaredMime = match[1];
      const buffer = Buffer.from(match[2], 'base64');

      if (buffer.length === 0 || buffer.length > MAX_BYTES) {
        throw new AppError(400, 'Image size must be between 1 byte and 5 MB.');
      }

      const hasCloudinary =
        Boolean(env.CLOUDINARY_CLOUD_NAME?.trim()) &&
        Boolean(env.CLOUDINARY_API_KEY?.trim()) &&
        Boolean(env.CLOUDINARY_API_SECRET?.trim()) &&
        !env.CLOUDINARY_CLOUD_NAME.includes('YOUR_');

      if (hasCloudinary) {
        try {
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
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME.trim())}/image/upload`,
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

          if (uploadRes.ok && uploadJson.secure_url) {
            res.status(201).json({
              success: true,
              data: {
                url: uploadJson.secure_url,
                publicId: uploadJson.public_id,
                format: uploadJson.format,
                bytes: uploadJson.bytes,
              },
            });
            return;
          }
          console.warn('[Upload] Cloudinary rejected upload, falling back to local storage:', uploadJson.error?.message);
        } catch (cloudErr: any) {
          console.warn('[Upload] Cloudinary request failed, falling back to local storage:', cloudErr?.message);
        }
      }

      const localData = saveLocalImage(buffer, declaredMime);
      res.status(201).json({
        success: true,
        data: localData,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
