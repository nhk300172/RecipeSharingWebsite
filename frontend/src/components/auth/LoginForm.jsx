/**
 * Biểu mẫu Đăng nhập (JWT Login Form).
 * - Hiển thị thông báo ngữ cảnh nếu người dùng vừa bị chuyển hướng từ thao tác cần đăng nhập.
 * - Hỗ trợ bật/tắt hiển thị mật khẩu (Show/Hide Password) bằng icon con mắt.
 * - Gửi yêu cầu đăng nhập bất đồng bộ lên POST /api/auth/login thông qua AuthContext.
 */
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { validateLoginForm } from "../../utils/validators";

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Lấy đường dẫn trang trước đó (để quay lại sau khi đăng nhập) và thông báo nhắc (nếu có)
  const redirectTo = location.state?.from || "/";
  const redirectMessage = location.state?.message || "";

  // Lưu giá trị người dùng đang nhập vào 2 ô Email và Password
  const [formData, setFormData] = useState({ email: "", password: "" });
  // Trạng thái bật/tắt hiển thị mật khẩu dạng chữ thường
  const [showPassword, setShowPassword] = useState(false);
  // Lưu thông báo lỗi validation tương ứng với từng ô nhập liệu
  const [errors, setErrors] = useState({});
  // Lưu thông báo lỗi xác thực trả về từ Backend (ví dụ sai email hoặc sai mật khẩu)
  const [serverError, setServerError] = useState("");
  // Trạng thái đang gửi request lên server để khóa nút tránh bấm đúp
  const [submitting, setSubmitting] = useState(false);

  // Cập nhật giá trị ô nhập và tự xóa thông báo lỗi cũ ngay khi người dùng gõ lại
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  // Xử lý sự kiện bấm nút Log In (bất đồng bộ)
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateLoginForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const result = await login(formData);
    setSubmitting(false);

    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    // Quay lại đúng trang trước đó người dùng đang xem
    navigate(redirectTo, { replace: true });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm"
    >
      {/* Phần đầu thẻ đăng nhập: căn giữa tiêu đề và mô tả cho cân đối */}
      <div className="mb-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome Back</h1>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-[var(--text-secondary)]">
          Sign in to create recipes, save favorites, and build your meal plan.
        </p>
      </div>

      {/* Khung thông báo lý do cần đăng nhập (khi khách bấm Add Recipe / Favorite) */}
      {redirectMessage && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-800 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-200">
          {redirectMessage}
        </div>
      )}

      {/* Khung hiển thị lỗi chung nếu sai tài khoản/mật khẩu hoặc lỗi kết nối */}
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

      {/* Ô nhập Mật khẩu kèm nút con mắt ẩn/hiện mật khẩu */}
      <div className="flex flex-col gap-1">
        <label htmlFor="login-password" className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] py-2 pl-3 pr-10 text-sm focus:border-orange-500 focus:outline-none"
          />
          {/* Nút chuyển đổi hiển thị mật khẩu (dùng type="button" để không tự submit form) */}
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
          </button>
        </div>
        {errors.password && (
          <span className="text-xs text-red-500">{errors.password}</span>
        )}
      </div>

      {/* Nút đăng nhập chính (khóa khi đang gọi API) */}
      <button
        type="submit"
        disabled={submitting}
        className="mt-1 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Logging in..." : "Log In"}
      </button>

      {/* Đường kẻ mảnh tách phần chuyển sang trang Đăng ký */}
      <p className="mt-1 border-t border-[var(--border-color)] pt-4 text-center text-sm text-[var(--text-secondary)]">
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
