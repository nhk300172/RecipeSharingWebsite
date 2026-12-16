/**
 * Context trung tâm quản lý toàn bộ dữ liệu liên quan đến công thức nấu ăn:
 * - Danh sách công thức (CRUD), yêu thích (Favorites), đánh giá sao (Ratings),
 *   bình luận (Comments) và lịch thực đơn 7 ngày (Meal Plan) đều đồng bộ trực tiếp với PostgreSQL qua Express API.
 * - Lịch sử tìm kiếm gần đây (recentSearches) tiếp tục lưu nhẹ ở localStorage để phục vụ gợi ý món.
 */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { mealPlanApi, recipeApi } from "../services/api";
import { EMPTY_WEEK_PLAN, WEEK_DAYS } from "../utils/mealPlanHelpers";
import { useAuth } from "./AuthContext";

const RecipeContext = createContext();

// Khóa lưu lịch sử từ khóa tìm kiếm gần đây trong trình duyệt
const SEARCH_HISTORY_KEY = "recipe_app_recent_searches";

/**
 * Chuyển đổi dữ liệu thực đơn từ Backend ({ Monday: [{ id, recipeId, recipe }, ...] })
 * sang định dạng { Monday: [{ entryId, recipeId }, ...] } mà CalendarView & @hello-pangea/dnd đang sử dụng.
 */
function mapServerMealPlan(serverPlan = {}) {
  const mapped = {};
  for (const day of WEEK_DAYS) {
    const dayItems = Array.isArray(serverPlan[day]) ? serverPlan[day] : [];
    mapped[day] = dayItems.map((item) => ({
      entryId: item.id || item.entryId,
      recipeId: item.recipeId,
    }));
  }
  return mapped;
}

export function RecipeProvider({ children }) {
  // Lấy người dùng hiện tại từ AuthContext (khi đổi tài khoản hoặc đăng xuất sẽ tự nạp lại dữ liệu riêng)
  const { user } = useAuth();
  const userId = user?.id || null;

  // Danh sách công thức, trạng thái đang tải và thông báo lỗi kết nối API (nếu có)
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState("");

  // Mảng ID các công thức mà tài khoản hiện tại đã thả tim
  const [favorites, setFavorites] = useState([]);

  // Lịch thực đơn 7 ngày của tài khoản hiện tại
  const [mealPlan, setMealPlanState] = useState(EMPTY_WEEK_PLAN);
  // Dùng ref giữ bản mới nhất của mealPlan để xử lý callback updater sạch sẽ, tránh gọi API 2 lần trong StrictMode
  const mealPlanRef = useRef(EMPTY_WEEK_PLAN);

  // Đồng bộ state mealPlan mới nhất vào ref sau khi render (đúng chuẩn react-hooks/refs)
  useEffect(() => {
    mealPlanRef.current = mealPlan;
  }, [mealPlan]);

  // Danh sách từ khóa tìm kiếm gần đây (tối đa 8 từ) phục vụ RecipeSuggestions
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Nạp danh sách công thức (+ thực đơn tuần nếu đã đăng nhập) từ Backend mỗi khi khởi chạy hoặc đổi tài khoản
  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      try {
        // Gọi song song danh sách công thức và thực đơn tuần (nếu đã có phiên đăng nhập)
        const [recipeList, mealPlanResponse] = await Promise.all([
          recipeApi.getAll(),
          userId ? mealPlanApi.get().catch(() => null) : Promise.resolve(null),
        ]);

        if (!active) return;

        setRecipes(recipeList);
        setApiNotice("");

        if (userId) {
          // Backend đã tính sẵn cờ isFavorite theo JWT của user hiện tại
          setFavorites(recipeList.filter((r) => r.isFavorite).map((r) => r.id));
          setMealPlanState(
            mealPlanResponse?.mealPlan
              ? mapServerMealPlan(mealPlanResponse.mealPlan)
              : EMPTY_WEEK_PLAN,
          );
        } else {
          setFavorites([]);
          setMealPlanState(EMPTY_WEEK_PLAN);
        }
      } catch (err) {
        if (active) {
          setApiNotice(
            err.message || "Không thể tải dữ liệu từ máy chủ Backend.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [userId]);

  // Tự động lưu lịch sử tìm kiếm vào localStorage
  useEffect(() => {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  /**
   * Cập nhật thực đơn tuần (hỗ trợ cả giá trị trực tiếp lẫn hàm updater cho kéo-thả DnD).
   * Cập nhật giao diện ngay lập tức (Optimistic UI), sau đó đồng bộ xuống PostgreSQL qua PUT /api/meal-plan.
   */
  const setMealPlan = (updater) => {
    if (!userId) return;

    const prevPlan = mealPlanRef.current;
    const nextPlan =
      typeof updater === "function" ? updater(prevPlan) : updater;

    // 1. Cập nhật UI tức thì để thao tác kéo-thả mượt mà
    mealPlanRef.current = nextPlan;
    setMealPlanState(nextPlan);

    // 2. Đồng bộ toàn bộ 7 ngày xuống Database bằng Prisma Transaction ở Backend
    mealPlanApi
      .sync(nextPlan)
      .then((res) => {
        if (res?.mealPlan) {
          const synced = mapServerMealPlan(res.mealPlan);
          mealPlanRef.current = synced;
          setMealPlanState(synced);
        }
      })
      .catch((err) => {
        console.error("Lỗi đồng bộ Meal Plan:", err);
        // Khôi phục lại trạng thái cũ nếu lưu thất bại
        mealPlanRef.current = prevPlan;
        setMealPlanState(prevPlan);
      });
  };

  /**
   * Thêm công thức mới qua POST /api/recipes và đưa lên đầu danh sách state.
   */
  const addRecipe = async (payload) => {
    const created = await recipeApi.create(payload);
    setRecipes((prev) => [created, ...prev]);
    return created;
  };

  /**
   * Cập nhật công thức theo id qua PATCH /api/recipes/:id và đồng bộ lại state.
   */
  const editRecipe = async (id, updates) => {
    const updated = await recipeApi.update(id, updates);
    setRecipes((prev) =>
      prev.map((r) => (String(r.id) === String(id) ? updated : r)),
    );
    return updated;
  };

  /**
   * Xóa công thức theo id qua DELETE /api/recipes/:id.
   * Đồng thời dọn sạch ID công thức đó khỏi state favorites và mealPlan hiện tại.
   */
  const deleteRecipe = async (id) => {
    await recipeApi.remove(id);
    setRecipes((prev) => prev.filter((r) => String(r.id) !== String(id)));
    setFavorites((prev) =>
      prev.filter((favId) => String(favId) !== String(id)),
    );

    setMealPlanState((prev) => {
      const cleaned = {};
      for (const day of WEEK_DAYS) {
        cleaned[day] = (prev[day] || []).filter(
          (entry) => String(entry.recipeId) !== String(id),
        );
      }
      return cleaned;
    });
  };

  /**
   * Bật/tắt trạng thái yêu thích (tim) cho tài khoản hiện tại qua POST /api/recipes/:id/favorite.
   * Trả về false ngay nếu người dùng chưa đăng nhập để component giao diện điều hướng sang /login.
   */
  const toggleFavorite = (recipeId) => {
    if (!userId) return false;

    const alreadyFav = favorites.some((id) => String(id) === String(recipeId));

    // Cập nhật giao diện ngay lập tức (Optimistic UI)
    setFavorites((prev) =>
      alreadyFav
        ? prev.filter((id) => String(id) !== String(recipeId))
        : [...prev, recipeId],
    );
    setRecipes((prev) =>
      prev.map((r) =>
        String(r.id) === String(recipeId)
          ? { ...r, isFavorite: !alreadyFav }
          : r,
      ),
    );

    // Gửi yêu cầu lưu xuống PostgreSQL, nếu lỗi thì hoàn tác lại UI
    recipeApi.toggleFavorite(recipeId).catch((err) => {
      console.error("Lỗi cập nhật yêu thích:", err);
      setFavorites((prev) =>
        alreadyFav
          ? [...prev, recipeId]
          : prev.filter((id) => String(id) !== String(recipeId)),
      );
      setRecipes((prev) =>
        prev.map((r) =>
          String(r.id) === String(recipeId)
            ? { ...r, isFavorite: alreadyFav }
            : r,
        ),
      );
    });

    return true;
  };

  /**
   * Chấm điểm 1–5 sao qua POST /api/recipes/:id/ratings (Backend tự upsert và tính lại điểm trung bình).
   */
  const rateRecipe = async (id, starValue) => {
    if (!userId) return null;
    const res = await recipeApi.rate(id, starValue);
    setRecipes((prev) =>
      prev.map((r) =>
        String(r.id) === String(id)
          ? {
              ...r,
              rating: res.rating,
              ratingsCount: res.ratingsCount,
              userRating: res.userRating,
            }
          : r,
      ),
    );
    return res;
  };

  /**
   * Thêm bình luận mới qua POST /api/recipes/:id/comments và chèn lên đầu danh sách bình luận của món.
   */
  const addComment = async (id, { text, content }) => {
    const message = String(text ?? content ?? "").trim();
    if (!message) return null;

    const newComment = await recipeApi.addComment(id, message);
    setRecipes((prev) =>
      prev.map((r) =>
        String(r.id) === String(id)
          ? { ...r, comments: [newComment, ...(r.comments || [])] }
          : r,
      ),
    );
    return newComment;
  };

  /**
   * Xóa bình luận theo commentId qua DELETE /api/recipes/:id/comments/:commentId (dành cho chủ bình luận hoặc Admin).
   */
  const deleteComment = async (recipeId, commentId) => {
    await recipeApi.deleteComment(recipeId, commentId);
    setRecipes((prev) =>
      prev.map((r) =>
        String(r.id) === String(recipeId)
          ? {
              ...r,
              comments: (r.comments || []).filter(
                (c) => String(c.id) !== String(commentId),
              ),
            }
          : r,
      ),
    );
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
        deleteComment,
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
