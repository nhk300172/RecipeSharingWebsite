import { Router } from 'express';
import {
  getMealPlan,
  addMealPlanItem,
  reorderMealPlan,
  syncMealPlan,
  removeMealPlanItem,
  clearMealPlan,
} from '../controllers/mealPlan.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Toàn bộ tính năng Meal Plan đều gắn với user đang đăng nhập
router.use(authenticate);

router.get('/', getMealPlan);
router.post('/', addMealPlanItem);
router.put('/', syncMealPlan);
router.patch('/reorder', reorderMealPlan);
router.delete('/', clearMealPlan);
router.delete('/:id', removeMealPlanItem);

export default router;
