import prisma from '../config/prisma.js';

const VALID_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const normalizeDay = (day) => {
  if (!day) return null;
  const found = VALID_DAYS.find((d) => d.toLowerCase() === String(day).trim().toLowerCase());
  return found || null;
};

const MEAL_ITEM_INCLUDE = {
  recipe: {
    select: {
      id: true,
      title: true,
      category: true,
      cookTime: true,
      servings: true,
      image: true,
      calories: true,
      protein: true,
      carbs: true,
      fat: true,
      dietaryTags: true,
    },
  },
};

const formatMealPlanResponse = (items) => {
  const planByDay = Object.fromEntries(VALID_DAYS.map((day) => [day, []]));
  const weeklyNutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 };

  for (const item of items) {
    const formattedItem = {
      id: item.id,
      dayOfWeek: item.dayOfWeek,
      position: item.position,
      recipeId: item.recipeId,
      recipe: {
        ...item.recipe,
        cookingTime: item.recipe.cookTime,
        nutritionalInfo: {
          calories: item.recipe.calories,
          protein: item.recipe.protein,
          carbs: item.recipe.carbs,
          fat: item.recipe.fat,
        },
      },
    };

    if (planByDay[item.dayOfWeek]) {
      planByDay[item.dayOfWeek].push(formattedItem);
    }

    weeklyNutrition.calories += item.recipe.calories || 0;
    weeklyNutrition.protein += item.recipe.protein || 0;
    weeklyNutrition.carbs += item.recipe.carbs || 0;
    weeklyNutrition.fat += item.recipe.fat || 0;
  }

  return {
    mealPlan: planByDay,
    items,
    totalMeals: items.length,
    weeklyNutrition: {
      calories: Math.round(weeklyNutrition.calories),
      protein: Number(weeklyNutrition.protein.toFixed(1)),
      carbs: Number(weeklyNutrition.carbs.toFixed(1)),
      fat: Number(weeklyNutrition.fat.toFixed(1)),
    },
  };
};

// GET /api/meal-plan
export const getMealPlan = async (req, res, next) => {
  try {
    const items = await prisma.mealPlanItem.findMany({
      where: { userId: req.user.id },
      include: MEAL_ITEM_INCLUDE,
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });

    res.json(formatMealPlanResponse(items));
  } catch (error) {
    next(error);
  }
};

// POST /api/meal-plan (Thêm 1 món vào 1 ngày trong tuần)
export const addMealPlanItem = async (req, res, next) => {
  try {
    const { recipeId, dayOfWeek } = req.body;
    const normalizedDay = normalizeDay(dayOfWeek);

    if (!recipeId || !normalizedDay) {
      return res.status(400).json({
        message: `Vui lòng cung cấp recipeId và dayOfWeek hợp lệ (${VALID_DAYS.join(', ')}).`,
      });
    }

    const recipe = await prisma.recipe.findUnique({ where: { id: String(recipeId) } });
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức này.' });
    }

    // Đặt món mới vào cuối danh sách của ngày đó
    const maxPos = await prisma.mealPlanItem.aggregate({
      where: { userId: req.user.id, dayOfWeek: normalizedDay },
      _max: { position: true },
    });

    const nextPosition = (maxPos._max.position ?? -1) + 1;

    const created = await prisma.mealPlanItem.create({
      data: {
        userId: req.user.id,
        recipeId: recipe.id,
        dayOfWeek: normalizedDay,
        position: nextPosition,
      },
      include: MEAL_ITEM_INCLUDE,
    });

    res.status(201).json({
      message: `Đã thêm món vào thực đơn ${normalizedDay}.`,
      item: created,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/meal-plan/reorder (Cập nhật thứ tự/ngày khi kéo-thả bằng Transaction)
export const reorderMealPlan = async (req, res, next) => {
  try {
    const { updates } = req.body;

    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        message: 'Danh sách updates phải là mảng gồm { id, dayOfWeek, position }.',
      });
    }

    const prepared = [];
    for (const u of updates) {
      const normalizedDay = normalizeDay(u.dayOfWeek);
      const pos = Number(u.position);
      if (!u.id || !normalizedDay || !Number.isInteger(pos) || pos < 0) {
        return res.status(400).json({
          message: 'Mỗi phần tử trong updates phải có id, dayOfWeek hợp lệ và position >= 0.',
        });
      }
      prepared.push({ id: String(u.id), dayOfWeek: normalizedDay, position: pos });
    }

    // Cập nhật đồng loạt trong 1 Transaction, chỉ tác động bản ghi thuộc user hiện tại
    await prisma.$transaction(
      prepared.map((u) =>
        prisma.mealPlanItem.updateMany({
          where: { id: u.id, userId: req.user.id },
          data: { dayOfWeek: u.dayOfWeek, position: u.position },
        })
      )
    );

    const items = await prisma.mealPlanItem.findMany({
      where: { userId: req.user.id },
      include: MEAL_ITEM_INCLUDE,
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });

    res.json({
      message: 'Đã lưu thứ tự thực đơn mới.',
      ...formatMealPlanResponse(items),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/meal-plan (Đồng bộ toàn bộ thực đơn tuần: { mealPlan: { Monday: [recipeId1, ...], ... } })
export const syncMealPlan = async (req, res, next) => {
  try {
    const { mealPlan } = req.body;
    if (!mealPlan || typeof mealPlan !== 'object') {
      return res.status(400).json({ message: 'Dữ liệu mealPlan không hợp lệ.' });
    }

    const rowsToInsert = [];
    for (const [dayKey, entries] of Object.entries(mealPlan)) {
      const normalizedDay = normalizeDay(dayKey);
      if (!normalizedDay || !Array.isArray(entries)) continue;

      entries.forEach((entry, index) => {
        const recipeId = typeof entry === 'string' ? entry : entry?.recipeId ?? entry?.id;
        if (recipeId) {
          rowsToInsert.push({
            userId: req.user.id,
            recipeId: String(recipeId),
            dayOfWeek: normalizedDay,
            position: index,
          });
        }
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.mealPlanItem.deleteMany({ where: { userId: req.user.id } });
      if (rowsToInsert.length > 0) {
        await tx.mealPlanItem.createMany({ data: rowsToInsert });
      }
    });

    const items = await prisma.mealPlanItem.findMany({
      where: { userId: req.user.id },
      include: MEAL_ITEM_INCLUDE,
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });

    res.json({
      message: 'Đã đồng bộ thực đơn tuần.',
      ...formatMealPlanResponse(items),
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/meal-plan/:id (Xóa 1 món khỏi thực đơn)
export const removeMealPlanItem = async (req, res, next) => {
  try {
    const existing = await prisma.mealPlanItem.findUnique({
      where: { id: req.params.id },
    });

    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ message: 'Không tìm thấy mục thực đơn này.' });
    }

    await prisma.mealPlanItem.delete({ where: { id: existing.id } });

    res.json({ message: 'Đã xóa món khỏi thực đơn.' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/meal-plan (Xóa toàn bộ thực đơn tuần của user)
export const clearMealPlan = async (req, res, next) => {
  try {
    await prisma.mealPlanItem.deleteMany({ where: { userId: req.user.id } });
    res.json({ message: 'Đã xóa toàn bộ thực đơn tuần.' });
  } catch (error) {
    next(error);
  }
};
