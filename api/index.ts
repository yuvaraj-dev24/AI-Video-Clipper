import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';

import { config } from '../server/config';
import { rateLimiterMiddleware } from '../server/middlewares/rateLimiterMiddleware';
import { errorHandlerMiddleware } from '../server/middlewares/errorHandlerMiddleware';
import { apiRouter } from '../server/routes/apiRouter';

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false, // Managed at Vercel header level or client level
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.disable('x-powered-by');

app.use('/api', rateLimiterMiddleware(config.rateLimitMaxRequests, config.rateLimitWindowMs));
app.use('/api', apiRouter);
app.use('/api', errorHandlerMiddleware);

export default app;
