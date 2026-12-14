// server/src/middleware/error.middleware.js
import { Prisma } from '@prisma/client';
import { config } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // ─── Prisma error translation ─────────────────────────────
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        statusCode = 409;
        const target = err.meta?.target;
        message = `Duplicate value for ${Array.isArray(target) ? target.join(', ') : target}`;
        break;
      }
      case 'P2025':
        statusCode = 404;
        message = 'Record not found';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Invalid reference to a related record';
        break;
      case 'P2039':
        statusCode = 503;
        message = 'Database is temporarily unavailable';
        break;
      default:
        statusCode = 400;
        message = 'Database request error';
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid data provided to the database layer';
  }

  // ─── Log non-operational errors ───────────────────────────
  if (!err.isOperational || statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error('💥  Unhandled error:', err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(details && { details }),
      ...(config.isDev && !err.isOperational && { stack: err.stack }),
    },
  });
};