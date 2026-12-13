/**
 * Tầng dịch vụ (API Service) chịu trách nhiệm giao tiếp HTTP với json-server.
 * Tích hợp sẵn cơ chế Fallback tự động chuyển sang localStorage nếu Mock API tắt
 * hoặc không thể kết nối, đảm bảo ứng dụng luôn hoạt động ổn định.
 */
import { INITIAL_RECIPES } from "./initialRecipes";

// Địa chỉ gốc của Mock API (ưu tiên biến môi trường nếu có, mặc định cổng 3001)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
// Tên khóa lưu trữ danh sách công thức trong localStorage
const RECIPES_STORAGE_KEY = "recipe_app_recipes";

/**
 * Đọc danh sách công thức đang lưu trong localStorage.
 * Nếu chưa có dữ liệu hoặc dữ liệu bị lỗi, tự động nạp 10 món mẫu từ INITIAL_RECIPES.
 */
const readLocalRecipes = () => {
  try {
    const raw = localStorage.getItem(RECIPES_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Bỏ qua nếu dữ liệu JSON trong localStorage bị hỏng
  }
  localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(INITIAL_RECIPES));
  return INITIAL_RECIPES;
};

/**
 * Ghi đè danh sách công thức mới nhất vào localStorage để đồng bộ dữ liệu offline.
 */
const saveLocalRecipes = (recipes) => {
  localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(recipes));
};

export const recipeApi = {
  /**
   * Lấy toàn bộ danh sách công thức (GET /recipes).
   * Nếu server trả về thành công thì đồng bộ bản sao vào localStorage;
   * nếu lỗi kết nối thì trả về dữ liệu cục bộ kèm cờ fromFallback = true.
   */
  async getAll() {
    try {
      const res = await fetch(`${API_BASE_URL}/recipes`);
      if (!res.ok) throw new Error("Failed to load recipes from server");
      const data = await res.json();
      saveLocalRecipes(data);
      return { data, fromFallback: false };
    } catch {
      const localData = readLocalRecipes();
      return {
        data: localData,
        fromFallback: true,
        error: "Demo / Offline Mode — your changes are saved locally in this browser.",
      };
    }
  },

  /**
   * Tạo công thức mới (POST /recipes).
   * Tự động gắn thêm id theo timestamp, rating mặc định, mảng comments rỗng và thời gian tạo.
   */
  async create(recipePayload) {
    const newRecipe = {
      ...recipePayload,
      id: Date.now(),
      rating: recipePayload.rating ?? 0,
      ratingsCount: recipePayload.ratingsCount ?? 0,
      comments: recipePayload.comments ?? [],
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/recipes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRecipe),
      });
      if (!res.ok) throw new Error("Failed to create recipe");
      const created = await res.json();
      // Đưa món mới lên đầu danh sách lưu trong localStorage
      const updated = [created, ...readLocalRecipes()];
      saveLocalRecipes(updated);
      return { data: created, fromFallback: false };
    } catch {
      // Fallback: vẫn thêm thành công vào localStorage khi không có server
      const updated = [newRecipe, ...readLocalRecipes()];
      saveLocalRecipes(updated);
      return { data: newRecipe, fromFallback: true };
    }
  },

  /**
   * Cập nhật một phần thông tin của công thức theo id (PATCH /recipes/:id).
   * Dùng chung cho sửa công thức, cập nhật điểm rating và thêm bình luận mới.
   */
  async update(id, updates) {
    const localList = readLocalRecipes();
    // Tạo sẵn bản danh sách đã cập nhật trong bộ nhớ cục bộ để dự phòng
    const updatedLocal = localList.map((r) =>
      String(r.id) === String(id) ? { ...r, ...updates } : r
    );
    const target = updatedLocal.find((r) => String(r.id) === String(id));

    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update recipe");
      const saved = await res.json();
      // Cập nhật lại đúng phần tử vừa lưu vào localStorage
      saveLocalRecipes(
        localList.map((r) => (String(r.id) === String(id) ? saved : r))
      );
      return { data: saved, fromFallback: false };
    } catch {
      saveLocalRecipes(updatedLocal);
      return { data: target, fromFallback: true };
    }
  },

  /**
   * Xóa một công thức theo id (DELETE /recipes/:id) và loại bỏ khỏi localStorage.
   */
  async remove(id) {
    const filtered = readLocalRecipes().filter((r) => String(r.id) !== String(id));
    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete recipe");
      saveLocalRecipes(filtered);
      return { success: true, fromFallback: false };
    } catch {
      saveLocalRecipes(filtered);
      return { success: true, fromFallback: true };
    }
  },

  /**
   * Đồng bộ bản sao thông tin tài khoản/hồ sơ người dùng lên Mock API (POST /users).
   * Nếu server không chạy thì bỏ qua âm thầm vì AuthContext đã lưu trong localStorage.
   */
  async syncUserProfile(user) {
    try {
      await fetch(`${API_BASE_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
    } catch {
      // Dữ liệu hồ sơ đã được lưu an toàn trong localStorage tại AuthContext
    }
  },
};