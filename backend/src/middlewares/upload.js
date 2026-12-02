import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { HttpError } from '../utils/HttpError.js';

export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.resolve(import.meta.dirname, '../../uploads');
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) cb(null, true);
    else cb(new HttpError(400, 'Formato de imagem inválido (use JPG, PNG ou WEBP)'));
  },
});
