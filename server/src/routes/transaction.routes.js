import { Router } from 'express';
import { list, create, update, remove, summary } from '../controllers/transaction.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionsQuerySchema,
  summaryQuerySchema,
} from '../validators/transaction.validator.js';

const router = Router();

// Every route in this file requires authentication.
router.use(authenticate);

// Order matters: /summary must come before /:id, or Express will
// treat "summary" as an id param.
router.get('/summary', validate({ query: summaryQuerySchema }), summary);
router.get('/', validate({ query: listTransactionsQuerySchema }), list);
router.post('/', validate({ body: createTransactionSchema }), create);
router.patch('/:id', validate({ body: updateTransactionSchema }), update);
router.delete('/:id', remove);

export default router;