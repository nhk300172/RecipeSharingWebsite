/**
 * Context trung tâm quản lý toàn bộ dữ liệu liên quan đến công thức nấu ăn:
 * danh sách công thức (CRUD), món yêu thích, đánh giá sao, bình luận,
 * lịch sử tìm kiếm (cho mục gợi ý) và lịch thực đơn tuần (Meal Plan).
 */
import { createContext, useContext, useEffect, useState } from "react";
import { recipeApi } from "../services/api";

const RecipeContext = createContext();

// Các khóa lưu trữ dữ liệu cá nhân của người dùng trong localStorage
const FAVORITES_KEY = "recipe_app_favorites";
const SEARCH_HISTORY_KEY = "recipe_app_recent_searches";
const MEAL_PLAN_KEY = "recipe_app_meal_plan";

// Cấu trúc mặc định của lịch thực đơn 7 ngày trong tuần
const EMPTY_WEEK = {
  Monday: [],
  Tuesday: [],
  Wednesday: [],
  Thursday: [],
  Friday: [],
  Saturday: [],
  Sunday: [],
};

export function RecipeProvider({ children }) {
  // Danh sách công thức, trạng thái đang tải và thông báo khi chạy chế độ fallback
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState("");

  // Mảng chứa ID các công thức được người dùng thả tim yêu thích
  const [favorites, setFavorites] = useState(() => {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  });

  // Danh sách từ khóa tìm kiếm gần đây (tối đa 8 từ) phục vụ tính năng RecipeSuggestions
  const [recentSearches, setRecentSearches] = useState(() => {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  });

  // Dữ liệu thực đơn 7 ngày, mỗi ngày chứa một mảng các công thức đã gán
  const [mealPlan, setMealPlan] = useState(() => {
    const raw = localStorage.getItem(MEAL_PLAN_KEY);
    return raw ? JSON.parse(raw) : EMPTY_WEEK;
  });

  // Gọi Mock API lấy toàn bộ công thức ngay khi ứng dụng khởi chạy lần đầu
  useEffect(() => {
    let active = true; // Tránh cập nhật state nếu component đã bị hủy (unmount)
    (async () => {
      setLoading(true);
      const { data, error } = await recipeApi.getAll();
      if (active) {
        setRecipes(data);
        setApiNotice(error || "");
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Tự động lưu favorites vào localStorage mỗi khi thay đổi
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  // Tự động lưu lịch sử tìm kiếm vào localStorage
  useEffect(() => {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Tự động lưu lịch thực đơn 7 ngày vào localStorage
  useEffect(() => {
    localStorage.setItem(MEAL_PLAN_KEY, JSON.stringify(mealPlan));
  }, [mealPlan]);

  /**
   * Thêm công thức mới qua API và đưa lên đầu danh sách state.
   */
  const addRecipe = async (payload) => {
    const { data } = await recipeApi.create(payload);
    setRecipes((prev) => [data, ...prev]);
    return data;
  };

  /**
   * Cập nhật một công thức theo id và đồng bộ lại mảng state hiện tại.
   */
  const editRecipe = async (id, updates) => {
    const { data } = await recipeApi.update(id, updates);
    setRecipes((prev) =>
      prev.map((r) => (String(r.id) === String(id) ? data : r)),
    );
    return data;
  };

  /**
   * Xóa công thức theo id và gỡ luôn khỏi danh sách yêu thích nếu đang có.
   */
  const deleteRecipe = async (id) => {
    await recipeApi.remove(id);
    setRecipes((prev) => prev.filter((r) => String(r.id) !== String(id)));
    setFavorites((prev) =>
      prev.filter((favId) => String(favId) !== String(id)),
    );
  };

  /**
   * Bật/tắt trạng thái yêu thích (tim) cho một công thức.
   */
  const toggleFavorite = (recipeId) => {
    setFavorites((prev) =>
      prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId],
    );
  };

  /**
   * Tính lại điểm trung bình 5 sao khi người dùng chấm điểm mới
   * theo công thức: (điểm_cũ * số_lượt_cũ + điểm_mới) / (số_lượt_cũ + 1).
   */
  const rateRecipe = async (id, starValue) => {
    const target = recipes.find((r) => String(r.id) === String(id));
    if (!target) return;
    const prevCount = target.ratingsCount || 1;
    const nextCount = prevCount + 1;
    const nextAvg = Number(
      (((target.rating || 0) * prevCount + starValue) / nextCount).toFixed(1),
    );
    await editRecipe(id, { rating: nextAvg, ratingsCount: nextCount });
  };

  /**
   * Thêm bình luận mới (cắt tối đa 500 ký tự) gắn kèm tên người dùng và timestamp,
   * sau đó lưu lên Mock API / localStorage.
   */
  const addComment = async (id, { username, authorEmail = "", text }) => {
    const target = recipes.find((r) => String(r.id) === String(id));
    if (!target) return;
    const newComment = {
      id: Date.now(),
      username: username || "Guest",
      authorEmail,
      text: text.trim().slice(0, 500),
      timestamp: new Date().toISOString(),
    };
    const nextComments = [newComment, ...(target.comments || [])];
    await editRecipe(id, { comments: nextComments });
  };

  /**
   * Ghi nhận từ khóa tìm kiếm mới nhất (không trùng lặp, giữ tối đa 8 từ gần nhất).
   */
  const recordSearch = (term) => {
    const clean = term.trim().toLowerCase();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t !== clean)].slice(0, 8),
    );
  };

  return (
    <RecipeContext.Provider
      value={{
        recipes,
        loading,
        apiNotice,
        favorites,
        recentSearches,
        mealPlan,
        setMealPlan,
        addRecipe,
        editRecipe,
        deleteRecipe,
        toggleFavorite,
        rateRecipe,
        addComment,
        recordSearch,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

// Custom hook giúp các component lấy dữ liệu công thức và các hàm thao tác
// eslint-disable-next-line react-refresh/only-export-components
export const useRecipes = () => useContext(RecipeContext);
