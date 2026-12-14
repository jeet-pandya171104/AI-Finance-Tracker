import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { parseReceipt } from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { parseReceiptSchema } from '../validators/ai.validator.js';

const router = Router();

// AI calls cost money. Throttle per IP to cap the damage from
// a runaway client or a malicious user.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Slow down — too many AI requests' } },
});

router.use(authenticate);
router.post('/parse-receipt', aiLimiter, validate({ body: parseReceiptSchema }), parseReceipt);

export default router;