import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { config } from '../config.js';
import { FileError } from '../errors/index.js';

const storage = multer.diskStorage({
  destination: '/tmp/uploads',
  filename: (_req, file, cb) => {
    const uniqueSuffix = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

function fileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void {
  if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new FileError(`File type "${file.mimetype}" is not allowed. Allowed types: ${config.upload.allowedMimeTypes.join(', ')}`));
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
});
