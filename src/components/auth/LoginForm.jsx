/**
 * Biểu mẫu Đăng nhập (Mock Login Form).
 * Kiểm tra định dạng email và độ dài mật khẩu (>= 8 ký tự) trước khi đối chiếu
 * với tài khoản đã đăng ký trong AuthContext (localStorage).
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { validateLoginForm } from "../../utils/validators";

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();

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

  // Xử lý sự kiện bấm nút Log In
  const handleSubmit = (e) => {
    e.preventDefault(); // Chặn hành vi tải lại trang mặc định của form HTML

    // Bước 1: Kiểm tra hợp lệ từng trường dữ liệu
    const validationErrors = validateLoginForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Bước 2: Gọi hàm login từ AuthContext kiểm tra tài khoản
    const result = login(formData);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    // Bước 3: Đăng nhập thành công thì chuyển hướng về trang chủ
    navigate("/", { state: { welcome: true } });
  };

  return (
    // Tắt validate mặc định của trình duyệt (noValidate) để hiển thị thông báo lỗi tùy chỉnh
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm"
    >
      {/* Tiêu đề form */}
      <div>
        <h1 className="text-2xl font-bold">Welcome Back</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Sign in to manage your recipes, favorites, and meal plans.
        </p>
      </div>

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

      {/* Nút gửi form đăng nhập */}
      <button
        type="submit"
        className="mt-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
      >
        Log In
      </button>

      {/* Đường dẫn chuyển sang trang Đăng ký nếu chưa có tài khoản */}
      <p className="text-center text-sm text-[var(--text-secondary)]">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-orange-600 hover:underline"
        >
          Register here
        </Link>
      </p>
    </form>
  );
}
