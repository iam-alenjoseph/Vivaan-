import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

export const config = {
  port: Number(process.env.PORT || 5001),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  jwtSecret:
    process.env.JWT_SECRET || 'vivaan-local-fallback-secret-change-in-production-2026',
  tokenTtlHours: Number(process.env.TOKEN_TTL_HOURS || 24),
  defaultWhatsAppNumber: (process.env.DEFAULT_WHATSAPP_NUMBER || '918590455472').replace(/\D/g, ''),
  sqlitePath: path.resolve(SERVER_ROOT, process.env.SQLITE_PATH || './data/vivaan.sqlite'),
  uploadsDir: path.join(SERVER_ROOT, 'uploads'),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  seedAdminEmail: (process.env.SEED_ADMIN_EMAIL || 'admin@vivaan.in').toLowerCase(),
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'VivaanAdmin@2026',
  seedStaffEmail: (process.env.SEED_STAFF_EMAIL || 'staff@vivaan.in').toLowerCase(),
  seedStaffPassword: process.env.SEED_STAFF_PASSWORD || 'VivaanStaff@2026',
};
