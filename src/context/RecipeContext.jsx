/**
 * Context trung tâm quản lý toàn bộ dữ liệu liên quan đến công thức nấu ăn:
 * danh sách công thức (CRUD), món yêu thích và thực đơn tuần tách riêng theo từng tài khoản,
 * đánh giá sao, bình luận và lịch sử tìm kiếm.
 */
import { createContext, useContext, useEffect, useState } from "react";
import { recipeApi } from "../services/api";
import { useAuth } from "./AuthContext";

const RecipeContext = createContext();

// Các khóa lưu trữ dữ liệu trong localStorage
const FAVORITES_KEY = "recipe_app_favorites_by_user";
const SEARCH_HISTORY_KEY = "recipe_app_recent_searches";
const MEAL_PLAN_KEY = "recipe_app_meal_plan_by_user";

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

/**
 * Đọc an toàn dữ liệu dạng bản đồ { [email]: data } từ localStorage.
 * Tự bỏ qua dữ liệu cũ sai định dạng (nếu có) để tránh lỗi crash.
 */
function readUserMap(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Bỏ qua nếu dữ liệu JSON trong localStorage bị hỏng
  }
  return {};
}

export function RecipeProvider({ children }) {
  // Lấy thông tin người dùng hiện tại từ AuthContext (vì RecipeProvider nằm bên trong AuthProvider)
  const { user } = useAuth();
  const userKey = user?.email?.toLowerCase() || null;

  // Danh sách công thức, trạng thái đang tải và thông báo khi chạy chế độ fallback
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState("");

  // Bản đồ lưu danh sách ID món yêu thích theo từng email: { "a@test.com": [1, 3], ... }
  const [favoritesByUser, setFavoritesByUser] = useState(() =>
    readUserMap(FAVORITES_KEY),
  );

  // Danh sách từ khóa tìm kiếm gần đây (tối đa 8 từ) phục vụ tính năng RecipeSuggestions
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Bản đồ lưu thực đơn 7 ngày theo từng email: { "a@test.com": { Monday: [...], ... } }
  const [mealPlanByUser, setMealPlanByUser] = useState(() =>
    readUserMap(MEAL_PLAN_KEY),
  );

  // Dữ liệu Yêu thích & Thực đơn hiện hành tương ứng với tài khoản đang đăng nhập
  // (Nếu chưa đăng nhập thì trả về danh sách trống)
  const favorites = userKey ? favoritesByUser[userKey] || [] : [];
  const mealPlan = userKey ? mealPlanByUser[userKey] || EMPTY_WEEK : EMPTY_WEEK;

  // Gọi Mock API lấy toàn bộ công thức ngay khi ứng dụng khởi chạy lần đầu
  useEffect(() => {
    let active = true;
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

  // Tự động lưu bản đồ favorites theo tài khoản vào localStorage mỗi khi thay đổi
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoritesByUser));
  }, [favoritesByUser]);

  // Tự động lưu lịch sử tìm kiếm vào localStorage
  useEffect(() => {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Tự động lưu bản đồ thực đơn 7 ngày theo tài khoản vào localStorage
  useEffect(() => {
    localStorage.setItem(MEAL_PLAN_KEY, JSON.stringify(mealPlanByUser));
  }, [mealPlanByUser]);

  /**
   * Hàm cập nhật thực đơn tuần cho đúng tài khoản đang đăng nhập (hỗ trợ cả giá trị trực tiếp và callback).
   */
  const setMealPlan = (updater) => {
    if (!userKey) return;
    setMealPlanByUser((prev) => {
      const currentPlan = prev[userKey] || EMPTY_WEEK;
      const nextPlan =
        typeof updater === "function" ? updater(currentPlan) : updater;
      return { ...prev, [userKey]: nextPlan };
    });
  };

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
   * Xóa công thức theo id và gỡ khỏi danh sách yêu thích của mọi tài khoản.
   */
  const deleteRecipe = async (id) => {
    await recipeApi.remove(id);
    setRecipes((prev) => prev.filter((r) => String(r.id) !== String(id)));

    // Dọn sạch ID công thức đã xóa khỏi danh sách yêu thích của tất cả người dùng
    setFavoritesByUser((prev) => {
      const cleaned = {};
      for (const [email, favIds] of Object.entries(prev)) {
        cleaned[email] = favIds.filter((favId) => String(favId) !== String(id));
      }
      return cleaned;
    });
  };

  /**
   * Bật/tắt trạng thái yêu thích (tim) cho tài khoản hiện tại.
   * Trả về false nếu người dùng chưa đăng nhập để component giao diện điều hướng sang /login.
   */
  const toggleFavorite = (recipeId) => {
    if (!userKey) return false;
    setFavoritesByUser((prev) => {
      const currentList = prev[userKey] || [];
      const nextList = currentList.includes(recipeId)
        ? currentList.filter((id) => id !== recipeId)
        : [...currentList, recipeId];
      return { ...prev, [userKey]: nextList };
    });
    return true;
  };

  /**
   * Tính lại điểm trung bình 5 sao khi người dùng chấm điểm mới.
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
   * Thêm bình luận mới (cắt tối đa 500 ký tự) gắn kèm tên, email, ảnh đại diện và timestamp.
   */
  const addComment = async (
    id,
    { username, authorEmail = "", avatarUrl = "", text },
  ) => {
    const target = recipes.find((r) => String(r.id) === String(id));
    if (!target) return;
    const newComment = {
      id: Date.now(),
      username: username || "Guest",
      authorEmail,
      avatarUrl,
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
