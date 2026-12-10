/**
 * Biểu mẫu Đăng nhập (Mock Login Form).
 * - Hiển thị thông báo ngữ cảnh nếu người dùng vừa bị chuyển hướng từ thao tác cần đăng nhập.
 * - Hỗ trợ đăng nhập thủ công hoặc đăng nhập nhanh 1-click bằng Demo User / Admin.
 */
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiShield, FiZap } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_ACCOUNT } from "../../utils/authHelpers";
import { validateLoginForm } from "../../utils/validators";

export default function LoginForm() {
  const { login, loginAsDemo, loginAsAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Lấy đường dẫn trang trước đó (để quay lại sau khi đăng nhập) và thông báo nhắc (nếu có)
  const redirectTo = location.state?.from || "/";
  const redirectMessage = location.state?.message || "";

  // Lưu giá trị người dùng đang nhập vào 2 ô Email và Password
  const [formData, setFormData] = useState({ email: "", password: "" });
  // Lưu thông báo lỗi validation tương ứng với từng ô nhập liệu
  const [errors, setErrors] = useState({});
  // Lưu thông báo lỗi xác thực chung (ví dụ sai email hoặc sai mật khẩu)
  const [serverError, setServerError] = useState("");

  // Cập nhật giá trị ô nhập và tự xóa thông báo lỗi cũ ngay khi người dùng gõ lại
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  // Xử lý sự kiện bấm nút Log In thủ công
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateLoginForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = login(formData);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    // Quay lại đúng trang trước đó người dùng đang xem
    navigate(redirectTo, { replace: true });
  };

  // Đăng nhập nhanh 1-click bằng tài khoản người dùng thường (DemoChef)
  const handleDemoLogin = () => {
    loginAsDemo();
    navigate(redirectTo, { replace: true });
  };

  // Đăng nhập nhanh 1-click bằng tài khoản Quản trị viên (AdminChef)
  const handleAdminLogin = () => {
    loginAsAdmin();
    navigate(redirectTo, { replace: true });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm"
    >
      {/* Tiêu đề form */}
      <div>
        <h1 className="text-2xl font-bold">Welcome Back</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Sign in to create recipes, save favorites, and build your meal plan.
        </p>
      </div>

      {/* Khung thông báo lý do cần đăng nhập (khi khách bấm Add Recipe / Favorite) */}
      {redirectMessage && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-800 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-200">
          {redirectMessage}
        </div>
      )}

      {/* Khung hiển thị lỗi chung nếu sai tài khoản/mật khẩu */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300"
        >
          {serverError}
        </div>
      )}

      {/* Ô nhập Email */}
      <div className="flex flex-col gap-1">
        <label htmlFor="login-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        />
        {errors.email && (
          <span className="text-xs text-red-500">{errors.email}</span>
        )}
      </div>

      {/* Ô nhập Mật khẩu */}
      <div className="flex flex-col gap-1">
        <label htmlFor="login-password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Minimum 8 characters"
          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        />
        {errors.password && (
          <span className="text-xs text-red-500">{errors.password}</span>
        )}
      </div>

      {/* Nút đăng nhập chính */}
      <button
        type="submit"
        className="mt-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
      >
        Log In
      </button>

      {/* Đường kẻ phân cách */}
      <div className="relative my-1 flex items-center justify-center">
        <span className="w-full border-t border-[var(--border-color)]" />
        <span className="bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-secondary)]">
          Quick Demo Access
        </span>
        <span className="w-full border-t border-[var(--border-color)]" />
      </div>

      {/* Cụm 2 nút đăng nhập nhanh: Tài khoản thường (DemoChef) & Quản trị viên (AdminChef) */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleDemoLogin}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-orange-300 bg-orange-50 px-3 py-2.5 text-xs font-semibold text-orange-700 transition-colors hover:bg-orange-100 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300 dark:hover:bg-orange-950/70"
        >
          <FiZap size={15} />
          Demo User
        </button>

        <button
          type="button"
          onClick={handleAdminLogin}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3 py-2.5 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300 dark:hover:bg-purple-950/70"
        >
          <FiShield size={15} />
          Admin (Full CRUD)
        </button>
      </div>

      {/* Ghi chú thông tin đăng nhập Admin để tiện nhập tay khi thuyết trình */}
      <p className="text-center text-xs text-[var(--text-secondary)]">
        Admin credentials:{" "}
        <span className="font-mono">{ADMIN_ACCOUNT.email}</span> /{" "}
        <span className="font-mono">{ADMIN_ACCOUNT.password}</span>
      </p>

      {/* Đường dẫn chuyển sang trang Đăng ký */}
      <p className="text-center text-sm text-[var(--text-secondary)]">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          state={location.state}
          className="font-semibold text-orange-600 hover:underline"
        >
          Register here
        </Link>
      </p>
    </form>
  );
}
