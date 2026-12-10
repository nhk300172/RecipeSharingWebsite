/**
 * Context quản lý xác thực người dùng giả lập (Mock Authentication + RBAC).
 * Hỗ trợ đăng ký (vai trò "user"), đăng nhập thủ công, đăng nhập nhanh Demo User / Admin,
 * đăng xuất, cập nhật hồ sơ và duy trì phiên đăng nhập qua localStorage.
 */
import { createContext, useContext, useEffect, useState } from "react";
import { recipeApi } from "../services/api";
import { ADMIN_ACCOUNT, DEMO_ACCOUNT } from "../utils/authHelpers";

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
   * Hàm phụ khởi tạo sẵn tài khoản Admin vào localStorage nếu chưa tồn tại.
   * Luôn đảm bảo giữ đúng role: "admin" cho tài khoản này.
   */
  const ensureAdminAccount = () => {
    const users = getUsersDb();
    const existingAdmin = users.find(
      (u) => u.email.toLowerCase() === ADMIN_ACCOUNT.email.toLowerCase(),
    );

    if (existingAdmin) {
      return { ...existingAdmin, role: "admin" };
    }

    const adminUser = {
      id: Date.now(),
      username: ADMIN_ACCOUNT.username,
      email: ADMIN_ACCOUNT.email,
      password: ADMIN_ACCOUNT.password,
      role: "admin",
      avatarUrl: ADMIN_ACCOUNT.avatarUrl,
      dietaryPreferences: [],
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, adminUser];
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(nextUsers));
    recipeApi.syncUserProfile(adminUser);
    return adminUser;
  };

  /**
   * Đăng ký tài khoản mới (luôn gán role: "user").
   * Kiểm tra không cho trùng Email, trùng Username và không được lấy trùng thông tin Admin hệ thống.
   */
  const register = ({ username, email, password, avatarUrl = "" }) => {
    const users = getUsersDb();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();

    if (
      normalizedEmail === ADMIN_ACCOUNT.email.toLowerCase() ||
      users.some((u) => u.email.toLowerCase() === normalizedEmail)
    ) {
      return { ok: false, error: "This email is already registered." };
    }

    if (
      normalizedUsername === ADMIN_ACCOUNT.username.toLowerCase() ||
      users.some((u) => u.username.toLowerCase() === normalizedUsername)
    ) {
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
      role: "user", // Tài khoản đăng ký mới luôn có quyền người dùng thường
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
   * Đăng nhập bằng email và mật khẩu.
   * Nếu khớp thông tin Admin mặc định dù chưa tạo trong localStorage thì tự kích hoạt tài khoản Admin.
   */
  const login = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUsersDb();

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail && u.password === password,
    );

    if (found) {
      setUser(found);
      return { ok: true, user: found };
    }

    // Cho phép gõ tay tài khoản Admin cố định để đăng nhập ngay trên trình duyệt mới
    if (
      normalizedEmail === ADMIN_ACCOUNT.email.toLowerCase() &&
      password === ADMIN_ACCOUNT.password
    ) {
      const adminUser = ensureAdminAccount();
      setUser(adminUser);
      return { ok: true, user: adminUser };
    }

    return { ok: false, error: "Invalid email or password." };
  };

  /**
   * Đăng nhập nhanh 1-click bằng tài khoản người dùng thường (DemoChef).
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
      role: "user",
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
   * Đăng nhập nhanh 1-click bằng tài khoản Quản trị viên (AdminChef - toàn quyền Sửa/Xóa).
   */
  const loginAsAdmin = () => {
    const adminUser = ensureAdminAccount();
    setUser(adminUser);
    return { ok: true, user: adminUser };
  };

  /**
   * Đăng xuất bằng cách xóa state user (useEffect sẽ tự dọn USER_KEY trong localStorage).
   */
  const logout = () => setUser(null);

  /**
   * Cập nhật thông tin hồ sơ (username, avatarUrl, dietaryPreferences).
   * Kiểm tra tránh đổi username trùng với tài khoản khác hoặc trùng tên Admin hệ thống.
   */
  const updateProfile = (updates) => {
    if (!user) return { ok: false, error: "Not logged in." };

    const users = getUsersDb();

    if (updates.username) {
      const nextUsername = updates.username.trim().toLowerCase();
      const isReservedAdminName =
        user.email.toLowerCase() !== ADMIN_ACCOUNT.email.toLowerCase() &&
        nextUsername === ADMIN_ACCOUNT.username.toLowerCase();

      const isTaken = users.some(
        (u) =>
          u.email !== user.email && u.username.toLowerCase() === nextUsername,
      );

      if (isTaken || isReservedAdminName) {
        return {
          ok: false,
          error: "This username is already taken. Please choose another.",
        };
      }
    }

    // Giữ nguyên trường role hiện có để tránh vô tình làm mất quyền Admin khi sửa hồ sơ
    const updatedUser = {
      ...user,
      ...updates,
      role: user.role || "user",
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
      value={{
        user,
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
