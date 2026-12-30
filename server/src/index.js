import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { seedDatabase } from './seed.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure schema & initial seed exist on boot
seedDatabase({ force: false });

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        config.clientUrls.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        origin.endsWith('.lhr.life') ||
        origin.endsWith('.localhost.run') ||
        origin.endsWith('.trycloudflare.com') ||
        origin.endsWith('.loca.lt') ||
        origin.endsWith('.onrender.com') ||
        origin.endsWith('.up.railway.app')
      ) {
        return cb(null, true);
      }
      return cb(new Error('Blocked by CORS policy'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Uploaded images
app.use('/uploads', express.static(config.uploadsDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', store: 'VIVAAN', timestamp: new Date().toISOString() });
});

// REST API routes
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Serve built client in production if client/dist exists
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// 404 handler for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[VIVAAN API Error]', err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: config.nodeEnv === 'production' && status === 500 ? 'Internal server error.' : err.message || 'Unexpected error.',
  });
});

app.listen(config.port, () => {
  console.log(`🚀 VIVAAN API running on http://localhost:${config.port}`);
  console.log(`📦 Database: ${config.sqlitePath}`);
  console.log(`📱 Default WhatsApp: +${config.defaultWhatsAppNumber}`);
});
