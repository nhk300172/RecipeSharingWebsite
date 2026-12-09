/**
 * Context quản lý xác thực người dùng giả lập (Mock Authentication).
 * Hỗ trợ đăng ký, đăng nhập, đăng nhập nhanh bằng tài khoản Demo, đăng xuất,
 * cập nhật hồ sơ cá nhân và duy trì phiên đăng nhập qua localStorage.
 */
import { createContext, useContext, useEffect, useState } from "react";
import { recipeApi } from "../services/api";
import { DEMO_ACCOUNT } from "../utils/authHelpers";

const AuthContext = createContext();
// Khóa lưu phiên người dùng đang đăng nhập hiện tại
const USER_KEY = "recipe_app_current_user";
// Khóa lưu danh sách tất cả các tài khoản đã đăng ký trên trình duyệt
const USERS_DB_KEY = "recipe_app_users_db";

export function AuthProvider({ children }) {
  // Khôi phục thông tin người dùng đang đăng nhập từ localStorage khi mở trang
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  // Tự động đồng bộ state user vào localStorage mỗi khi đăng nhập, cập nhật hoặc đăng xuất
  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  // Hàm phụ đọc danh sách tài khoản đã lưu trong localStorage
  const getUsersDb = () => {
    const raw = localStorage.getItem(USERS_DB_KEY);
    return raw ? JSON.parse(raw) : [];
  };

  /**
   * Đăng ký tài khoản mới.
   * Kiểm tra không cho trùng Email và không cho trùng Username (không phân biệt hoa/thường).
   */
  const register = ({ username, email, password, avatarUrl = "" }) => {
    const users = getUsersDb();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "This email is already registered." };
    }

    if (users.some((u) => u.username.toLowerCase() === normalizedUsername)) {
      return {
        ok: false,
        error: "This username is already taken. Please choose another.",
      };
    }

    const newUser = {
      id: Date.now(),
      username: username.trim(),
      email: normalizedEmail,
      password,
      avatarUrl: avatarUrl.trim(),
      dietaryPreferences: [],
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, newUser];
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(nextUsers));
    setUser(newUser);
    recipeApi.syncUserProfile(newUser);
    return { ok: true, user: newUser };
  };

  /**
   * Đăng nhập bằng email và mật khẩu, đối chiếu với danh sách tài khoản trong localStorage.
   */
  const login = ({ email, password }) => {
    const users = getUsersDb();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password,
    );
    if (!found) {
      return { ok: false, error: "Invalid email or password." };
    }
    setUser(found);
    return { ok: true, user: found };
  };

  /**
   * Đăng nhập nhanh 1-click bằng tài khoản Demo (phục vụ kiểm thử & thuyết trình).
   * Nếu tài khoản Demo đã tồn tại trong localStorage thì dùng lại hồ sơ cũ;
   * nếu chưa có thì tự động khởi tạo mới.
   */
  const loginAsDemo = () => {
    const users = getUsersDb();
    const existingDemo = users.find(
      (u) => u.email.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase(),
    );

    if (existingDemo) {
      setUser(existingDemo);
      return { ok: true, user: existingDemo };
    }

    const demoUser = {
      id: Date.now(),
      username: DEMO_ACCOUNT.username,
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
      avatarUrl: DEMO_ACCOUNT.avatarUrl,
      dietaryPreferences: ["high-protein"],
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, demoUser];
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(nextUsers));
    setUser(demoUser);
    recipeApi.syncUserProfile(demoUser);
    return { ok: true, user: demoUser };
  };

  /**
   * Đăng xuất bằng cách xóa state user (useEffect sẽ tự dọn USER_KEY trong localStorage).
   */
  const logout = () => setUser(null);

  /**
   * Cập nhật thông tin hồ sơ (username, avatarUrl, dietaryPreferences).
   * Kiểm tra tránh trường hợp đổi username trùng với tài khoản khác.
   */
  const updateProfile = (updates) => {
    if (!user) return { ok: false, error: "Not logged in." };

    const users = getUsersDb();

    if (updates.username) {
      const nextUsername = updates.username.trim().toLowerCase();
      const isTaken = users.some(
        (u) =>
          u.email !== user.email && u.username.toLowerCase() === nextUsername,
      );
      if (isTaken) {
        return {
          ok: false,
          error: "This username is already taken. Please choose another.",
        };
      }
    }

    const updatedUser = {
      ...user,
      ...updates,
      username: updates.username ? updates.username.trim() : user.username,
    };

    const nextUsers = users.map((u) =>
      u.email === user.email ? updatedUser : u,
    );
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(nextUsers));
    setUser(updatedUser);
    recipeApi.syncUserProfile(updatedUser);
    return { ok: true, user: updatedUser };
  };

  return (
    <AuthContext.Provider
      value={{ user, login, loginAsDemo, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook giúp các component truy cập nhanh dữ liệu và hàm xác thực
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
