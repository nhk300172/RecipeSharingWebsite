import { createContext, useContext, useEffect, useState } from "react";
import { recipeApi } from "../services/api";

const AuthContext = createContext();
const USER_KEY = "recipe_app_current_user";
const USERS_DB_KEY = "recipe_app_users_db";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  const getUsersDb = () => {
    const raw = localStorage.getItem(USERS_DB_KEY);
    return raw ? JSON.parse(raw) : [];
  };

  const register = ({ username, email, password, avatarUrl = "" }) => {
    const users = getUsersDb();
    const normalizedEmail = email.trim().toLowerCase(); // <-- thêm chuẩn hóa
    const normalizedUsername = username.trim().toLowerCase(); // <-- thêm chuẩn hóa

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "This email is already registered." };
    }

    // <-- thêm kiểm tra trùng username (không phân biệt hoa/thường)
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

  const logout = () => setUser(null);

  const updateProfile = (updates) => {
    if (!user) return { ok: false, error: "Not logged in." };

    const users = getUsersDb();

    // <-- thêm kiểm tra tránh đổi username trùng với người dùng khác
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
      value={{ user, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
