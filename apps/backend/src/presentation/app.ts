// Express App - Main HTTP Server
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { config } from '../config.js';
import { authRouter } from './controllers/authController.js';
import { targetRouter } from './controllers/targetController.js';
import { alertRouter } from './controllers/alertController.js';
import { metricsRouter } from './controllers/metricsController.js';
import { healthRouter } from './controllers/healthController.js';
import { statsRouter } from './controllers/statsController.js';
import { notificationRouter } from './controllers/notificationController.js';
import { publicRouter } from './controllers/publicController.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp(): express.Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));

  // Parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Compression
  app.use(compression());

  // Logging
  app.use(morgan('combined'));

  // Routes
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/targets', targetRouter);
  app.use('/api/v1/alerts', alertRouter);
  app.use('/api/v1/metrics', metricsRouter);
  app.use('/api/v1/stats', statsRouter);
  app.use('/api/v1/notifications', notificationRouter);
  app.use('/api/v1/public', publicRouter);
  app.use('/health', healthRouter);

  // Root endpoint
  app.get('/', (_req, res) => {
    res.json({
      name: 'PingGuard API',
      version: '3.0.0',
      endpoints: {
        auth: '/api/v1/auth',
        targets: '/api/v1/targets',
        alerts: '/api/v1/alerts',
        metrics: '/api/v1/metrics',
        stats: '/api/v1/stats',
        notifications: '/api/v1/notifications',
        health: '/health',
      },
    });
  });

  // Error handling
  app.use(errorHandler);

  return app;
}
