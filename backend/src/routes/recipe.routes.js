import { Router } from 'express';
import {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addComment,
  deleteComment,
  rateRecipe,
  toggleFavorite,
} from '../controllers/recipe.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Public (có nhận diện user nếu gửi kèm JWT để biết isFavorite & userRating)
router.get('/', optionalAuth, getRecipes);
router.get('/:id', optionalAuth, getRecipeById);

// CRUD công thức (yêu cầu đăng nhập + kiểm tra Owner/Admin khi sửa/xóa)
router.post('/', authenticate, createRecipe);
router.put('/:id', authenticate, updateRecipe);
router.patch('/:id', authenticate, updateRecipe);
router.delete('/:id', authenticate, deleteRecipe);

// Tương tác: bình luận, đánh giá sao, yêu thích
router.post('/:id/comments', authenticate, addComment);
router.delete('/:id/comments/:commentId', authenticate, deleteComment);
router.post('/:id/ratings', authenticate, rateRecipe);
router.post('/:id/favorite', authenticate, toggleFavorite);

export default router;
