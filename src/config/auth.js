import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const SECRET_PENGEMBANGAN = crypto.randomBytes(32).toString('hex');

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET wajib diatur pada lingkungan produksi.');
  }
  console.warn(
    '[peringatan] JWT_SECRET belum diatur. Menggunakan secret acak khusus proses ini; token akan tidak valid setelah server restart.'
  );
}

export const JWT_SECRET = process.env.JWT_SECRET || SECRET_PENGEMBANGAN;
export const JWT_TTL = 3600; // detik (1 jam), sama seperti FINISHED_VER/main.php
