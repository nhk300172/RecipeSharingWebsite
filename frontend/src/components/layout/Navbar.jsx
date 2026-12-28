/**
 * Thanh điều hướng chính (Header + Navigation Bar) cố định ở đầu trang.
 * Hỗ trợ Responsive (Desktop + Mobile drawer), nút đổi Theme, lời chào + avatar tròn
 * và gắn thêm huy hiệu "Admin" khi tài khoản đang đăng nhập mang quyền quản trị.
 */
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiLogOut, FiMenu, FiUser, FiX } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { isAdmin } from "../../utils/authHelpers";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Trạng thái đóng/mở menu thả xuống trên màn hình điện thoại
  const [menuOpen, setMenuOpen] = useState(false);

  // Kiểm tra người dùng hiện tại có phải Admin không để hiện huy hiệu nhận diện
  const adminMode = isAdmin(user);

  // Xử lý đăng xuất: xóa phiên người dùng, đóng menu mobile và đưa về trang chủ
  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  // Hàm sinh class động cho NavLink: tô màu cam nổi bật mục trang đang mở (isActive)
  const navLinkClass = ({ isActive }) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-orange-600 text-white"
        : "text-[var(--text-primary)] hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-slate-800"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-surface)] transition-colors">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo thương hiệu bấm vào quay về trang chủ */}
        {/* Logo kết hợp icon + tên thương hiệu (bo góc nhẹ nền trắng giúp rõ nét ở cả Dark Mode) */}
        <Link
          to="/"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <img
            src="/logo.png"
            alt="Recipe Sharing Website logo"
            className="h-9 w-9 rounded-lg bg-white object-contain p-0.5 shadow-xs"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-orange-600">
              BiteBook
            </span>
            <span className="hidden text-[10px] font-medium tracking-wider text-[var(--text-secondary)] sm:block">
              SHARE · COOK · CONNECT
            </span>
          </div>
        </Link>

        {/* Các liên kết điều hướng chính trên Desktop */}
        <div className="hidden items-center gap-2 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Recipes
          </NavLink>
          <NavLink to="/meal-planner" className={navLinkClass}>
            Meal Planner
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            Profile
          </NavLink>
        </div>

        {/* Khu vực nút đổi Theme và trạng thái tài khoản trên Desktop */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-[var(--border-color)] py-1 pl-1 pr-3 text-sm font-medium hover:border-orange-500"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.username}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                    <FiUser size={14} />
                  </span>
                )}
                <span>Hi, {user.username}</span>
                {/* Huy hiệu Admin hiển thị ngay cạnh tên khi đăng nhập bằng tài khoản quản trị */}
                {adminMode && (
                  <span className="rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Admin
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <FiLogOut size={15} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-sm font-medium transition-colors hover:border-orange-500 hover:text-orange-600"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-orange-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Cụm nút điều khiển trên Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-[var(--border-color)] p-2"
          >
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </nav>

      {/* Ngăn kéo menu thả xuống dành riêng cho Mobile */}
      {menuOpen && (
        <div className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              Recipes
            </NavLink>
            <NavLink
              to="/meal-planner"
              className={navLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              Meal Planner
            </NavLink>
            <NavLink
              to="/profile"
              className={navLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              Profile
            </NavLink>
            <hr className="my-1 border-[var(--border-color)]" />
            {user ? (
              <div className="flex items-center justify-between pt-1">
                <span className="flex items-center gap-2 text-sm font-medium">
                  Signed in as {user.username}
                  {adminMode && (
                    <span className="rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-red-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg border border-[var(--border-color)] py-2 text-center text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-orange-600 py-2 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
