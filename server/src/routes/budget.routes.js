// server/src/routes/budget.routes.js
import { Router } from 'express';
import { list, create, update, remove } from '../controllers/budget.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createBudgetSchema,
  updateBudgetSchema,
} from '../validators/budget.validator.js';

const router = Router();
router.use(authenticate);

router.get('/', list);
router.post('/', validate({ body: createBudgetSchema }), create);
router.patch('/:id', validate({ body: updateBudgetSchema }), update);
router.delete('/:id', remove);

export default router;