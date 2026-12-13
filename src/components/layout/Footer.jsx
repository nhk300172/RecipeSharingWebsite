/**
 * Thanh chân trang tối giản (Footer) sử dụng thẻ ngữ nghĩa HTML5 <footer>.
 * - Tự động đồng bộ Light/Dark Mode thông qua biến CSS toàn cục.
 * - Responsive: xếp dọc căn giữa trên Mobile và dàn ngang gọn gàng trên màn hình từ sm trở lên.
 */
import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-[var(--border-color)] bg-[var(--bg-surface)] transition-colors">
      {/* Dùng max-w-6xl để thẳng hàng mép trái/phải với thanh Navbar */}
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm sm:flex-row sm:px-6 lg:px-8">
        {/* Khối thương hiệu: Logo + BiteBook + Bản quyền */}
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <Link
            to="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-90"
          >
            {/* Khung bọc overflow-hidden + scale-125 giúp cắt bớt lề trắng thừa của ảnh logo.
                Nếu sau này bạn cắt ảnh sát viền icon rồi thì có thể bỏ class scale-125. */}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
              <img
                src="/logo.png"
                alt="BiteBook logo"
                className="h-full w-full scale-125 object-contain"
              />
            </span>
            <span className="text-base font-bold tracking-tight text-orange-600">
              BiteBook
            </span>
          </Link>
          <p className="text-xs text-[var(--text-secondary)]">
            &copy; {currentYear} BiteBook. All rights reserved.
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
