/**
 * Context quản lý trạng thái giao diện Sáng / Tối (Light / Dark Mode) toàn ứng dụng.
 * Lưu lựa chọn của người dùng vào localStorage để giữ nguyên sau khi tải lại trang.
 */
import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Khởi tạo theme từ localStorage; nếu người dùng vào lần đầu thì mặc định là "light"
  const [theme, setTheme] = useState(
    () => localStorage.getItem("recipe_app_theme") || "light",
  );

  // Mỗi khi state theme thay đổi: bật/tắt class "dark" trên thẻ <html> và lưu lại
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("recipe_app_theme", theme);
  }, [theme]);

  // Hàm đảo trạng thái giữa "light" và "dark"
  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook giúp các component con lấy nhanh { theme, toggleTheme }
// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
