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
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "This email is already registered." };
    }
    const newUser = {
      id: Date.now(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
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
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    const users = getUsersDb().map((u) =>
      u.email === user.email ? updatedUser : u,
    );
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    setUser(updatedUser);
    recipeApi.syncUserProfile(updatedUser);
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
