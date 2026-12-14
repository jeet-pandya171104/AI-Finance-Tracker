// server/src/routes/category.routes.js
import { Router } from 'express';
import { list, create, update, remove } from '../controllers/category.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createCategorySchema,
  updateCategorySchema,
  deleteCategoryQuerySchema,
} from '../validators/category.validator.js';

const router = Router();
router.use(authenticate);

router.get('/', list);
router.post('/', validate({ body: createCategorySchema }), create);
router.patch('/:id', validate({ body: updateCategorySchema }), update);
router.delete('/:id', validate({ query: deleteCategoryQuerySchema }), remove);

export default router;