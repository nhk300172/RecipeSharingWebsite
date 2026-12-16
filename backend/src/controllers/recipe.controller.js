import prisma from '../config/prisma.js';
import { isOwnerOrAdmin } from '../middleware/auth.middleware.js';

const RECIPE_INCLUDE = {
  author: {
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      role: true,
    },
  },
  comments: {
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      },
    },
  },
  ratings: {
    select: {
      userId: true,
      value: true,
    },
  },
  favorites: {
    select: {
      userId: true,
    },
  },
};

const normalizeSteps = (steps, instructions) => {
  if (Array.isArray(steps)) {
    return steps.map((s) => String(s).trim()).filter(Boolean);
  }
  if (Array.isArray(instructions)) {
    return instructions.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof instructions === 'string' && instructions.trim()) {
    return instructions
      .split(/\n+|(?<=\.)\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizeIngredients = (ingredients) => {
  if (Array.isArray(ingredients)) {
    return ingredients
      .map((item) => (typeof item === 'string' ? item.trim() : item))
      .filter(Boolean);
  }
  if (typeof ingredients === 'string') {
    return ingredients
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const formatComment = (c) => ({
  id: c.id,
  content: c.content,
  text: c.content,
  userId: c.userId,
  username: c.user?.name || 'Anonymous',
  authorEmail: c.user?.email || null,
  avatarUrl: c.user?.avatar || null,
  createdAt: c.createdAt,
  timestamp: c.createdAt,
});

const formatRecipe = (recipe, currentUserId = null) => {
  const ratings = recipe.ratings || [];
  const ratingsCount = ratings.length;
  const averageRating =
    ratingsCount > 0
      ? Number((ratings.reduce((sum, r) => sum + r.value, 0) / ratingsCount).toFixed(1))
      : 0;

  const userRating = currentUserId
    ? ratings.find((r) => r.userId === currentUserId)?.value ?? null
    : null;

  const favorites = recipe.favorites || [];
  const isFavorite = currentUserId
    ? favorites.some((f) => f.userId === currentUserId)
    : false;

  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    dietaryTags: recipe.dietaryTags || [],
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    cookingTime: recipe.cookTime,
    servings: recipe.servings,
    image: recipe.image,
    ingredients: recipe.ingredients || [],
    steps: recipe.steps || [],
    instructions: (recipe.steps || []).join(' '),
    calories: recipe.calories,
    protein: recipe.protein,
    carbs: recipe.carbs,
    fat: recipe.fat,
    nutritionalInfo: {
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
    },
    rating: averageRating,
    ratingsCount,
    userRating,
    isFavorite,
    favoritesCount: favorites.length,
    authorId: recipe.authorId,
    author: recipe.author?.name || 'Unknown',
    authorInfo: recipe.author || null,
    comments: (recipe.comments || []).map(formatComment),
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt,
  };
};

// GET /api/recipes?search=&category=&dietary=&maxCookingTime=&sort=&favoritesOnly=
export const getRecipes = async (req, res, next) => {
  try {
    const {
      search,
      category,
      dietary,
      maxCookingTime,
      sort = 'newest',
      authorId,
      favoritesOnly,
    } = req.query;

    const where = {};

    if (category && category !== 'All') {
      where.category = { equals: String(category), mode: 'insensitive' };
    }

    if (dietary) {
      const tags = String(dietary)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (tags.length > 0) {
        where.dietaryTags = { hasEvery: tags };
      }
    }

    if (maxCookingTime) {
      const maxTime = Number(maxCookingTime);
      if (!Number.isNaN(maxTime) && maxTime > 0) {
        where.cookTime = { lte: maxTime };
      }
    }

    if (authorId) {
      where.authorId = String(authorId);
    }

    if (favoritesOnly === 'true') {
      if (!req.user) {
        return res.status(401).json({ message: 'Vui lòng đăng nhập để xem danh sách yêu thích.' });
      }
      where.favorites = { some: { userId: req.user.id } };
    }

    const recipes = await prisma.recipe.findMany({
      where,
      include: RECIPE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    let formatted = recipes.map((r) => formatRecipe(r, req.user?.id));

    // Tìm kiếm theo tiêu đề, mô tả hoặc tên nguyên liệu
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      formatted = formatted.filter((r) => {
        const inTitle = r.title.toLowerCase().includes(q);
        const inDesc = r.description.toLowerCase().includes(q);
        const inIngredients = Array.isArray(r.ingredients)
          ? r.ingredients.some((ing) => String(ing).toLowerCase().includes(q))
          : false;
        return inTitle || inDesc || inIngredients;
      });
    }

    // Sắp xếp kết quả
    switch (sort) {
      case 'rating':
        formatted.sort((a, b) => b.rating - a.rating || b.ratingsCount - a.ratingsCount);
        break;
      case 'cookingTime':
      case 'quickest':
        formatted.sort((a, b) => a.cookTime - b.cookTime);
        break;
      case 'calories':
        formatted.sort((a, b) => a.calories - b.calories);
        break;
      case 'oldest':
        formatted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      default:
        // newest (đã sắp xếp sẵn từ Prisma)
        break;
    }

    res.json({
      count: formatted.length,
      recipes: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/recipes/:id
export const getRecipeById = async (req, res, next) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: RECIPE_INCLUDE,
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    res.json({ recipe: formatRecipe(recipe, req.user?.id) });
  } catch (error) {
    next(error);
  }
};

// POST /api/recipes
export const createRecipe = async (req, res, next) => {
  try {
    const {
      title,
      description = '',
      category = 'Dinner',
      dietaryTags = [],
      prepTime = 0,
      cookTime,
      cookingTime,
      servings = 1,
      image = null,
      ingredients = [],
      steps,
      instructions,
      calories,
      protein,
      carbs,
      fat,
      nutritionalInfo = {},
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Tên món ăn không được để trống.' });
    }

    const parsedIngredients = normalizeIngredients(ingredients);
    if (parsedIngredients.length === 0) {
      return res.status(400).json({ message: 'Vui lòng nhập ít nhất 1 nguyên liệu.' });
    }

    const parsedSteps = normalizeSteps(steps, instructions);

    const created = await prisma.recipe.create({
      data: {
        title: String(title).trim(),
        description: String(description).trim(),
        category: String(category).trim() || 'Dinner',
        dietaryTags: Array.isArray(dietaryTags) ? dietaryTags.map(String) : [],
        prepTime: Math.max(0, Number(prepTime) || 0),
        cookTime: Math.max(0, Number(cookTime ?? cookingTime) || 0),
        servings: Math.max(1, Number(servings) || 1),
        image: image ? String(image).trim() : null,
        ingredients: parsedIngredients,
        steps: parsedSteps,
        calories: Math.max(0, Math.round(Number(calories ?? nutritionalInfo.calories) || 0)),
        protein: Math.max(0, Number(protein ?? nutritionalInfo.protein) || 0),
        carbs: Math.max(0, Number(carbs ?? nutritionalInfo.carbs) || 0),
        fat: Math.max(0, Number(fat ?? nutritionalInfo.fat) || 0),
        authorId: req.user.id,
      },
      include: RECIPE_INCLUDE,
    });

    res.status(201).json({
      message: 'Tạo công thức mới thành công.',
      recipe: formatRecipe(created, req.user.id),
    });
  } catch (error) {
    next(error);
  }
};

// PUT / PATCH /api/recipes/:id
export const updateRecipe = async (req, res, next) => {
  try {
    const existing = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    if (!isOwnerOrAdmin(req.user, existing.authorId)) {
      return res.status(403).json({ message: 'Bạn chỉ có thể chỉnh sửa công thức của chính mình.' });
    }

    const {
      title,
      description,
      category,
      dietaryTags,
      prepTime,
      cookTime,
      cookingTime,
      servings,
      image,
      ingredients,
      steps,
      instructions,
      calories,
      protein,
      carbs,
      fat,
      nutritionalInfo,
    } = req.body;

    const dataToUpdate = {};

    if (title !== undefined) {
      const trimmed = String(title).trim();
      if (!trimmed) return res.status(400).json({ message: 'Tên món ăn không được để trống.' });
      dataToUpdate.title = trimmed;
    }
    if (description !== undefined) dataToUpdate.description = String(description).trim();
    if (category !== undefined) dataToUpdate.category = String(category).trim();
    if (dietaryTags !== undefined && Array.isArray(dietaryTags)) {
      dataToUpdate.dietaryTags = dietaryTags.map(String);
    }
    if (prepTime !== undefined) dataToUpdate.prepTime = Math.max(0, Number(prepTime) || 0);
    if (cookTime !== undefined || cookingTime !== undefined) {
      dataToUpdate.cookTime = Math.max(0, Number(cookTime ?? cookingTime) || 0);
    }
    if (servings !== undefined) dataToUpdate.servings = Math.max(1, Number(servings) || 1);
    if (image !== undefined) dataToUpdate.image = image ? String(image).trim() : null;
    if (ingredients !== undefined) dataToUpdate.ingredients = normalizeIngredients(ingredients);
    if (steps !== undefined || instructions !== undefined) {
      dataToUpdate.steps = normalizeSteps(steps, instructions);
    }

    const nextCal = calories ?? nutritionalInfo?.calories;
    const nextPro = protein ?? nutritionalInfo?.protein;
    const nextCarbs = carbs ?? nutritionalInfo?.carbs;
    const nextFat = fat ?? nutritionalInfo?.fat;

    if (nextCal !== undefined) dataToUpdate.calories = Math.max(0, Math.round(Number(nextCal) || 0));
    if (nextPro !== undefined) dataToUpdate.protein = Math.max(0, Number(nextPro) || 0);
    if (nextCarbs !== undefined) dataToUpdate.carbs = Math.max(0, Number(nextCarbs) || 0);
    if (nextFat !== undefined) dataToUpdate.fat = Math.max(0, Number(nextFat) || 0);

    const updated = await prisma.recipe.update({
      where: { id: existing.id },
      data: dataToUpdate,
      include: RECIPE_INCLUDE,
    });

    res.json({
      message: 'Cập nhật công thức thành công.',
      recipe: formatRecipe(updated, req.user.id),
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/recipes/:id
export const deleteRecipe = async (req, res, next) => {
  try {
    const existing = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    if (!isOwnerOrAdmin(req.user, existing.authorId)) {
      return res.status(403).json({ message: 'Bạn chỉ có thể xóa công thức của chính mình.' });
    }

    await prisma.recipe.delete({ where: { id: existing.id } });

    res.json({ message: 'Đã xóa công thức thành công.' });
  } catch (error) {
    next(error);
  }
};

// POST /api/recipes/:id/comments
export const addComment = async (req, res, next) => {
  try {
    const content = String(req.body.content ?? req.body.text ?? '').trim();

    if (!content) {
      return res.status(400).json({ message: 'Nội dung bình luận không được để trống.' });
    }
    if (content.length > 500) {
      return res.status(400).json({ message: 'Bình luận không được vượt quá 500 ký tự.' });
    }

    const recipe = await prisma.recipe.findUnique({ where: { id: req.params.id } });
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        userId: req.user.id,
        recipeId: recipe.id,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    });

    res.status(201).json({
      message: 'Đã thêm bình luận.',
      comment: formatComment(comment),
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/recipes/:id/comments/:commentId
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await prisma.comment.findUnique({
      where: { id: req.params.commentId },
    });

    if (!comment || comment.recipeId !== req.params.id) {
      return res.status(404).json({ message: 'Không tìm thấy bình luận này.' });
    }

    if (!isOwnerOrAdmin(req.user, comment.userId)) {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này.' });
    }

    await prisma.comment.delete({ where: { id: comment.id } });

    res.json({ message: 'Đã xóa bình luận thành công.' });
  } catch (error) {
    next(error);
  }
};

// POST /api/recipes/:id/ratings
export const rateRecipe = async (req, res, next) => {
  try {
    const value = Number(req.body.value ?? req.body.rating);

    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return res.status(400).json({ message: 'Điểm đánh giá phải là số nguyên từ 1 đến 5.' });
    }

    const recipe = await prisma.recipe.findUnique({ where: { id: req.params.id } });
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    await prisma.rating.upsert({
      where: {
        userId_recipeId: {
          userId: req.user.id,
          recipeId: recipe.id,
        },
      },
      update: { value },
      create: {
        userId: req.user.id,
        recipeId: recipe.id,
        value,
      },
    });

    const stats = await prisma.rating.aggregate({
      where: { recipeId: recipe.id },
      _avg: { value: true },
      _count: { value: true },
    });

    res.json({
      message: 'Đã lưu đánh giá.',
      rating: Number((stats._avg.value || 0).toFixed(1)),
      ratingsCount: stats._count.value,
      userRating: value,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/recipes/:id/favorite (Bật / tắt yêu thích)
export const toggleFavorite = async (req, res, next) => {
  try {
    const recipe = await prisma.recipe.findUnique({ where: { id: req.params.id } });
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    const key = {
      userId: req.user.id,
      recipeId: recipe.id,
    };

    const existing = await prisma.favorite.findUnique({
      where: { userId_recipeId: key },
    });

    let isFavorite;
    if (existing) {
      await prisma.favorite.delete({ where: { userId_recipeId: key } });
      isFavorite = false;
    } else {
      await prisma.favorite.create({ data: key });
      isFavorite = true;
    }

    const favoritesCount = await prisma.favorite.count({
      where: { recipeId: recipe.id },
    });

    res.json({
      message: isFavorite ? 'Đã thêm vào yêu thích.' : 'Đã bỏ khỏi yêu thích.',
      isFavorite,
      favoritesCount,
    });
  } catch (error) {
    next(error);
  }
};
