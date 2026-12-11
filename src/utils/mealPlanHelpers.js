/**
 * Bộ hàm tiện ích cho Lịch thực đơn 7 ngày (Meal Planner) và Gợi ý công thức (Recipe Suggestions).
 * Tách riêng logic tính toán dinh dưỡng và chấm điểm gợi ý khỏi UI để dễ kiểm thử và bảo trì.
 */

// Danh sách cố định 7 ngày trong tuần khớp đúng key của mealPlan trong RecipeContext
export const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Cấu trúc lịch thực đơn trống dùng khi người dùng bấm xóa toàn bộ lịch tuần
export const EMPTY_WEEK_PLAN = {
  Monday: [],
  Tuesday: [],
  Wednesday: [],
  Thursday: [],
  Friday: [],
  Saturday: [],
  Sunday: [],
};

/**
 * Tạo một mục món ăn có mã định danh duy nhất (entryId) để đưa vào lịch thực đơn.
 * Dùng entryId riêng giúp người dùng có thể xếp cùng 1 công thức vào nhiều ngày khác nhau
 * mà không bị trùng draggableId trong thư viện @hello-pangea/dnd.
 */
export function createMealEntry(recipeId) {
  return {
    entryId: `meal-${recipeId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    recipeId,
  };
}

/**
 * Tính tổng Calories, Protein, Fat, Carbs cho một mảng các mục món ăn (1 ngày hoặc cả 7 ngày).
 * Tính dựa trên giá trị mỗi khẩu phần (per-serving) từ nutritionalInfo của công thức gốc.
 */
export function calculateNutritionTotals(entries = [], recipes = []) {
  const recipeMap = new Map(recipes.map((r) => [String(r.id), r]));

  return entries.reduce(
    (totals, entry) => {
      const recipe = recipeMap.get(String(entry.recipeId));
      // Bỏ qua an toàn nếu công thức gốc đã bị xóa khỏi hệ thống
      if (!recipe) return totals;

      const info = recipe.nutritionalInfo || {};
      return {
        calories: totals.calories + (Number(info.calories) || 0),
        protein: totals.protein + (Number(info.protein) || 0),
        fat: totals.fat + (Number(info.fat) || 0),
        carbs: totals.carbs + (Number(info.carbs) || 0),
        mealCount: totals.mealCount + 1,
      };
    },
    { calories: 0, protein: 0, fat: 0, carbs: 0, mealCount: 0 }
  );
}

/**
 * Tính tổng dinh dưỡng gộp của toàn bộ 7 ngày trong tuần.
 */
export function calculateWeeklyNutrition(mealPlan = EMPTY_WEEK_PLAN, recipes = []) {
  const allEntries = WEEK_DAYS.flatMap((day) => mealPlan[day] || []);
  return calculateNutritionTotals(allEntries, recipes);
}

/**
 * Thuật toán chọn 3–5 công thức "Suggested for You" dựa trên 4 tín hiệu:
 * 1. Danh mục giống với các món người dùng đã thả tim (Favorite categories).
 * 2. Khớp từ khóa trong lịch sử tìm kiếm gần đây (recentSearches từ localStorage).
 * 3. Khớp sở thích ăn uống trong hồ sơ người dùng (dietaryPreferences).
 * 4. Độ thịnh hành (Trending) tính theo điểm đánh giá sao và số lượng bình luận.
 */
export function getSuggestedRecipes(
  recipes = [],
  { favorites = [], recentSearches = [], dietaryPreferences = [], limit = 5 } = {}
) {
  if (!recipes || recipes.length === 0) return [];

  // Tập hợp danh mục của các công thức người dùng đã yêu thích
  const favCategories = new Set(
    recipes
      .filter((r) => favorites.includes(r.id))
      .map((r) => r.category)
      .filter(Boolean)
  );

  // Chấm điểm từng công thức và gắn kèm nhãn lý do gợi ý dễ hiểu cho người dùng
  const scored = recipes.map((recipe) => {
    let score = 0;
    let reason = "Trending";

    // Điểm nền theo độ thịnh hành (đánh giá sao + mức độ tương tác bình luận)
    const ratingScore = (Number(recipe.rating) || 0) * 2;
    const commentScore = (recipe.comments?.length || 0) * 1.2;
    score += ratingScore + commentScore;

    // Cộng điểm nếu món khớp sở thích ăn uống trong hồ sơ cá nhân
    if (dietaryPreferences.length > 0 && recipe.dietaryTags?.length > 0) {
      const matchedDiet = recipe.dietaryTags.some((tag) =>
        dietaryPreferences.includes(tag)
      );
      if (matchedDiet) {
        score += 4;
        reason = "Matches your diet";
      }
    }

    // Cộng điểm cao nếu món cùng danh mục với món yêu thích (ưu tiên món chưa thả tim để khám phá mới)
    if (favCategories.has(recipe.category)) {
      const isAlreadyFav = favorites.includes(recipe.id);
      score += isAlreadyFav ? 1.5 : 5;
      if (!isAlreadyFav) {
        reason = `More in ${recipe.category}`;
      }
    }

    // Cộng điểm mạnh nhất nếu tiêu đề, mô tả hoặc nguyên liệu khớp từ khóa tìm kiếm gần đây
    if (recentSearches.length > 0) {
      const searchableText = [
        recipe.title || "",
        recipe.description || "",
        ...(recipe.ingredients || []),
      ]
        .join(" ")
        .toLowerCase();

      const matchedSearch = recentSearches.find((term) =>
        searchableText.includes(term)
      );
      if (matchedSearch) {
        score += 6;
        reason = `Matches "${matchedSearch}"`;
      }
    }

    return { recipe, score, reason };
  });

  // Sắp xếp giảm dần theo tổng điểm và cắt lấy tối đa `limit` công thức (mặc định 5 món)
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(limit, recipes.length));
}