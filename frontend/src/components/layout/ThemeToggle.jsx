/**
 * Nút chuyển đổi giao diện Sáng / Tối (Light / Dark Mode).
 * Lấy trực tiếp trạng thái theme và hàm toggleTheme từ ThemeContext.
 */
import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {
  // Đọc giao diện hiện tại và hàm đổi giao diện từ Context
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      // Mô tả nút cho trình đọc màn hình (hỗ trợ khả năng tiếp cận - Accessibility)
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-sm font-medium transition-colors duration-200 hover:border-orange-500 hover:text-orange-600"
    >
      {/* Đổi biểu tượng Mặt trời (chế độ tối) hoặc Mặt trăng (chế độ sáng) */}
      {isDark ? (
        <FiSun className="text-amber-400" />
      ) : (
        <FiMoon className="text-slate-600" />
      )}
      {/* Ẩn chữ trên màn hình điện thoại quá nhỏ, hiện từ kích thước sm trở lên */}
      <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
