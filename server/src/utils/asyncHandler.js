// server/src/utils/asyncHandler.js

/**
 * Express 5 auto-forwards rejected promises from async handlers, but
 * wrapping keeps us Express-4 compatible AND makes the intent explicit.
 * Without this, every controller needs its own try/catch.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);