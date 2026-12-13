/**
 * Thanh chân trang tối giản (Footer) sử dụng thẻ ngữ nghĩa HTML5 <footer>.
 * - Tự động đồng bộ Light/Dark Mode thông qua biến CSS toàn cục.
 * - Responsive: xếp dọc căn giữa trên Mobile và dàn ngang gọn gàng trên màn hình từ sm trở lên.
 */
import { Link } from "react-router-dom";

export default function Footer() {
  // Lấy tự động năm hiện tại cho dòng bản quyền
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-[var(--border-color)] bg-[var(--bg-surface)] transition-colors">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm sm:flex-row sm:px-6 lg:px-8">
        {/* Tên thương hiệu và dòng bản quyền */}
        <div className="text-center sm:text-left">
          <Link
            to="/"
            className="font-bold tracking-tight text-orange-600 hover:opacity-90"
          >
            RecipeShare
          </Link>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            &copy; {currentYear} RecipeShare. All rights reserved.
          </p>
        </div>

        {/* Các liên kết điều hướng nhanh đồng bộ với thanh Navbar */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[var(--text-secondary)]"
        >
          <Link to="/" className="transition-colors hover:text-orange-600">
            Recipes
          </Link>
          <Link
            to="/meal-planner"
            className="transition-colors hover:text-orange-600"
          >
            Meal Planner
          </Link>
          <Link
            to="/profile"
            className="transition-colors hover:text-orange-600"
          >
            Profile
          </Link>
        </nav>

        {/* Chú thích ngắn về công nghệ sử dụng */}
        <p className="text-xs text-[var(--text-secondary)]">
          Built with React &amp; Tailwind CSS
        </p>
      </div>
    </footer>
  );
}
