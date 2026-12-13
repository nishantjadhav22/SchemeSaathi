const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const { env } = require('./config/env');
const { createApiLimiter, createAuthLimiter } = require('./middleware/rateLimiter');
const createAuthRouter = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const createApp = (options = {}) => {
  const app = express();

  const allowedOrigins = (options.allowedOrigins || [env.FRONTEND_URL])
    .filter(Boolean)
    .map((origin) => origin.replace(/\/$/, ''));

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }
        const normalized = origin.replace(/\/$/, '');
        if (allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS policy: Origin ${origin} is not allowed.`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body & Cookie parsing
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());

  // Rate limiters
  const apiLimiter = createApiLimiter(options.apiRateLimitMax || 300);
  const authLimiter = createAuthLimiter(options.authRateLimitMax || 50);

  app.use('/api', apiLimiter);

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    const dbState = mongoose.connection.readyState;
    const dbStatusMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    return res.status(200).json({
      success: true,
      service: 'SchemeSaathi API - Module 1',
      status: 'ok',
      database: dbStatusMap[dbState] || 'unknown',
      timestamp: new Date().toISOString(),
    });
  });

  // Module 1 API routes
  app.use('/api/auth', createAuthRouter(authLimiter));
  app.use('/api/profile', profileRoutes);

  // 404 & global error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
