/**
 * Context quản lý xác thực người dùng thật (JWT Authentication + RBAC) qua Express API.
 * - Lưu JWT Token vào localStorage (thông qua tokenStorage) và xác thực lại qua GET /api/auth/me mỗi lần tải trang.
 * - Hỗ trợ đăng ký, đăng nhập thủ công, đăng nhập nhanh Demo User / Admin, đăng xuất và cập nhật hồ sơ.
 */
import { createContext, useContext, useEffect, useState } from "react";
import { authApi, tokenStorage } from "../services/api";
import { ADMIN_ACCOUNT, DEMO_ACCOUNT } from "../utils/authHelpers";

const AuthContext = createContext();
// Khóa lưu bản sao nhẹ thông tin user để hiển thị tức thì trong lúc chờ /api/auth/me phản hồi
const USER_CACHE_KEY = "recipe_app_current_user";

/**
 * Chuẩn hóa object user trả về từ Backend để tương thích hoàn toàn với các component cũ
 * (vừa có name/avatar vừa có username/avatarUrl và luôn có mảng dietaryPreferences).
 */
function normalizeUser(apiUser) {
  if (!apiUser) return null;
  return {
    id: apiUser.id,
    name: apiUser.name || apiUser.username || "Chef",
    username: apiUser.username || apiUser.name || "Chef",
    email: apiUser.email,
    role: apiUser.role || "USER",
    avatar: apiUser.avatar || apiUser.avatarUrl || "",
    avatarUrl: apiUser.avatarUrl || apiUser.avatar || "",
    dietaryPreferences: Array.isArray(apiUser.dietaryPreferences)
      ? apiUser.dietaryPreferences
      : [],
    createdAt: apiUser.createdAt,
  };
}

export function AuthProvider({ children }) {
  // Đọc tạm bản cache từ localStorage (nếu còn token) để giao diện không bị nháy khi F5
  const [user, setUser] = useState(() => {
    if (!tokenStorage.get()) return null;
    try {
      const saved = localStorage.getItem(USER_CACHE_KEY);
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });

  // Trạng thái đang kiểm tra lại phiên đăng nhập với Backend khi mới mở trang
  const [authLoading, setAuthLoading] = useState(Boolean(tokenStorage.get()));

  // Đồng bộ bản cache user mỗi khi state thay đổi
  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_CACHE_KEY);
    }
  }, [user]);

  // Xác thực lại JWT Token với Backend (GET /api/auth/me) mỗi khi khởi chạy ứng dụng
  useEffect(() => {
    let active = true;
    const token = tokenStorage.get();

    // Khi không có token, state user (null) và authLoading (false) đã đúng sẵn từ useState nên thoát luôn
    if (!token) {
      return;
    }

    (async () => {
      try {
        const data = await authApi.getMe();
        if (active) {
          setUser(normalizeUser(data.user));
        }
      } catch (err) {
        // Nếu token hết hạn hoặc không hợp lệ (401) thì xóa sạch phiên đăng nhập
        if (active && err.status === 401) {
          tokenStorage.clear();
          setUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  /**
   * Đăng ký tài khoản mới qua POST /api/auth/register.
   * Server tự mã hóa mật khẩu bằng bcryptjs, gán role = USER và trả về JWT Token.
   */
  const register = async ({ username, email, password, avatarUrl = "" }) => {
    try {
      const data = await authApi.register({
        name: username.trim(),
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        avatarUrl: avatarUrl.trim(),
      });
      tokenStorage.set(data.token);
      const nextUser = normalizeUser(data.user);
      setUser(nextUser);
      return { ok: true, user: nextUser };
    } catch (err) {
      return {
        ok: false,
        error: err.message || "Registration failed. Please try again.",
      };
    }
  };

  /**
   * Đăng nhập bằng email và mật khẩu qua POST /api/auth/login.
   */
  const login = async ({ email, password }) => {
    try {
      const data = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
      });
      tokenStorage.set(data.token);
      const nextUser = normalizeUser(data.user);
      setUser(nextUser);
      return { ok: true, user: nextUser };
    } catch (err) {
      return {
        ok: false,
        error: err.message || "Invalid email or password.",
      };
    }
  };

  /**
   * Đăng nhập nhanh 1-click bằng tài khoản người dùng thường (DemoChef) có sẵn trong DB.
   */
  const loginAsDemo = async () =>
    login({
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
    });

  /**
   * Đăng nhập nhanh 1-click bằng tài khoản Quản trị viên (AdminChef) có sẵn trong DB.
   */
  const loginAsAdmin = async () =>
    login({
      email: ADMIN_ACCOUNT.email,
      password: ADMIN_ACCOUNT.password,
    });

  /**
   * Đăng xuất: xóa sạch JWT Token và thông tin user đang lưu.
   */
  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  /**
   * Cập nhật thông tin hồ sơ (username, avatarUrl, dietaryPreferences) qua PATCH /api/auth/me.
   */
  const updateProfile = async (updates) => {
    if (!user) return { ok: false, error: "Not logged in." };

    try {
      const data = await authApi.updateMe({
        name:
          updates.username !== undefined ? updates.username.trim() : undefined,
        username:
          updates.username !== undefined ? updates.username.trim() : undefined,
        avatar:
          updates.avatarUrl !== undefined
            ? updates.avatarUrl.trim()
            : undefined,
        avatarUrl:
          updates.avatarUrl !== undefined
            ? updates.avatarUrl.trim()
            : undefined,
        dietaryPreferences: updates.dietaryPreferences,
      });

      const nextUser = normalizeUser(data.user);
      setUser(nextUser);
      return { ok: true, user: nextUser };
    } catch (err) {
      return {
        ok: false,
        error: err.message || "Could not update profile.",
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        login,
        loginAsDemo,
        loginAsAdmin,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook giúp các component truy cập nhanh dữ liệu và hàm xác thực
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
