/**
 * Tầng dịch vụ (API Service) giao tiếp với Backend Express REST API (PERN Stack).
 * Tự động đính kèm JWT Token từ localStorage vào Header Authorization.
 */
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const TOKEN_KEY = "bitebook_token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  },
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, options = {}) {
  const { method = "GET", body, headers = {}, auth = true } = options;

  const finalHeaders = { ...headers };
  if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = tokenStorage.get();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const networkErr = new Error(
      "Không thể kết nối đến máy chủ Backend (http://localhost:5000)."
    );
    networkErr.isNetworkError = true;
    throw networkErr;
  }

  // Đọc dữ liệu JSON phản hồi từ server (gán null nếu phản hồi rỗng hoặc không phải định dạng JSON)
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }


  if (!response.ok) {
    const err = new Error(data?.message || `Yêu cầu thất bại (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const authApi = {
  async register({ name, username, email, password, avatarUrl = "" }) {
    return request("/auth/register", {
      method: "POST",
      auth: false,
      body: {
        name: name || username,
        username: username || name,
        email,
        password,
        avatarUrl,
      },
    });
  },

  async login({ email, password }) {
    return request("/auth/login", {
      method: "POST",
      auth: false,
      body: { email, password },
    });
  },

  async getMe() {
    return request("/auth/me", { method: "GET" });
  },

  async updateMe(updates) {
    return request("/auth/me", {
      method: "PATCH",
      body: updates,
    });
  },
};

export const recipeApi = {
  async getAll(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value));
      }
    });
    const query = searchParams.toString();
    const data = await request(`/recipes${query ? `?${query}` : ""}`);
    return data.recipes || [];
  },

  async getById(id) {
    const data = await request(`/recipes/${id}`);
    return data.recipe;
  },

  async create(payload) {
    const data = await request("/recipes", {
      method: "POST",
      body: payload,
    });
    return data.recipe;
  },

  async update(id, updates) {
    const data = await request(`/recipes/${id}`, {
      method: "PATCH",
      body: updates,
    });
    return data.recipe;
  },

  async remove(id) {
    return request(`/recipes/${id}`, {
      method: "DELETE",
    });
  },

  async addComment(recipeId, content) {
    const data = await request(`/recipes/${recipeId}/comments`, {
      method: "POST",
      body: { content },
    });
    return data.comment;
  },

  async deleteComment(recipeId, commentId) {
    return request(`/recipes/${recipeId}/comments/${commentId}`, {
      method: "DELETE",
    });
  },

  async rate(recipeId, value) {
    return request(`/recipes/${recipeId}/ratings`, {
      method: "POST",
      body: { value },
    });
  },

  async toggleFavorite(recipeId) {
    return request(`/recipes/${recipeId}/favorite`, {
      method: "POST",
    });
  },
};

export const mealPlanApi = {
  async get() {
    return request("/meal-plan", { method: "GET" });
  },

  async addItem(recipeId, dayOfWeek) {
    return request("/meal-plan", {
      method: "POST",
      body: { recipeId, dayOfWeek },
    });
  },

  async sync(mealPlan) {
    return request("/meal-plan", {
      method: "PUT",
      body: { mealPlan },
    });
  },

  async reorder(updates) {
    return request("/meal-plan/reorder", {
      method: "PATCH",
      body: { updates },
    });
  },

  async removeItem(id) {
    return request(`/meal-plan/${id}`, {
      method: "DELETE",
    });
  },

  async clear() {
    return request("/meal-plan", {
      method: "DELETE",
    });
  },
};
