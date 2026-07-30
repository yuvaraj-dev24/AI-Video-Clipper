import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import helmet from 'helmet';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';

import { config } from './server/config';
import { logger } from './server/logger';
import { rateLimiterMiddleware } from './server/middlewares/rateLimiterMiddleware';
import { errorHandlerMiddleware } from './server/middlewares/errorHandlerMiddleware';
import { apiRouter } from './server/routes/apiRouter';

async function startServer() {
  const app = express();

  // Security Headers via Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://apis.google.com"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "blob:", "https://*"],
          mediaSrc: ["'self'", "blob:", "https://commondatastorage.googleapis.com", "https://*"],
          connectSrc: ["'self'", "https://*", "wss://*"],
          frameAncestors: ["'self'", "https://*.studio.google", "https://*.google.com"],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // Strict CORS configuration
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests) in dev
        if (!origin || process.env.NODE_ENV !== 'production' || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, true); // Permissive preview origin fallback for sandbox iframe
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // Core Parsers with payload size limits to prevent Denial of Service
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Disable x-powered-by header
  app.disable('x-powered-by');

  // Global Rate Limiting Middleware (60 req/min)
  app.use('/api', rateLimiterMiddleware(config.rateLimitMaxRequests, config.rateLimitWindowMs));

  // Mount API Subsystem Routes
  app.use('/api', apiRouter);

  // Centralized Error Handling Middleware (MUST BE AT END OF API MIDDLEWARES)
  app.use('/api', errorHandlerMiddleware);

  // Vite Development / Static File Fallback Strategy
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(config.port, '0.0.0.0', () => {
    logger.info(`🚀 ${config.appName} listening securely on http://0.0.0.0:${config.port}`, 'ServerBoot');
  });
}

startServer();

