/**
 * Biểu mẫu Đăng ký tài khoản mới (Mock Register Form).
 * Hỗ trợ nhập username, email, mật khẩu (>= 8 ký tự), link ảnh đại diện tùy chọn
 * kèm khung xem trước ảnh đại diện hình tròn ngay khi dán URL.
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { validateRegisterForm } from "../../utils/validators";

export default function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();

  // State lưu trữ 4 trường dữ liệu của form đăng ký
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    avatarUrl: "",
  });
  // Lỗi kiểm tra từng trường nhập liệu
  const [errors, setErrors] = useState({});
  // Lỗi từ AuthContext (ví dụ email hoặc username đã tồn tại)
  const [serverError, setServerError] = useState("");

  // Cập nhật trường đang gõ và xóa cảnh báo lỗi của trường đó
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  // Xử lý bấm nút Register
  const handleSubmit = (e) => {
    e.preventDefault();

    // Kiểm tra hợp lệ toàn bộ form trước khi đăng ký
    const validationErrors = validateRegisterForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Gọi hàm register trong AuthContext (tự kiểm tra trùng email & username)
    const result = register(formData);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    // Đăng ký và tự động đăng nhập thành công -> chuyển về trang chủ
    navigate("/", { state: { welcome: true } });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm"
    >
      {/* Phần đầu thẻ đăng ký: căn giữa đồng bộ với trang đăng nhập */}
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Create an Account</h1>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-[var(--text-secondary)]">
          Join RecipeShare to publish your own dishes and save meal plans.
        </p>
      </div>

      {/* Khung hiển thị lỗi trùng email / username */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300"
        >
          {serverError}
        </div>
      )}

      {/* Ô nhập Username */}
      <div className="flex flex-col gap-1">
        <label htmlFor="reg-username" className="text-sm font-medium">
          Username
        </label>
        <input
          id="reg-username"
          name="username"
          type="text"
          value={formData.username}
          onChange={handleChange}
          placeholder="ChefAlex"
          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        />
        {errors.username && (
          <span className="text-xs text-red-500">{errors.username}</span>
        )}
      </div>

      {/* Ô nhập Email */}
      <div className="flex flex-col gap-1">
        <label htmlFor="reg-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="reg-email"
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
        <label htmlFor="reg-password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="reg-password"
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

      {/* Ô nhập đường dẫn ảnh đại diện (không bắt buộc) */}
      <div className="flex flex-col gap-1">
        <label htmlFor="reg-avatar" className="text-sm font-medium">
          Profile Picture URL{" "}
          <span className="text-xs text-[var(--text-secondary)]">
            (optional)
          </span>
        </label>
        <input
          id="reg-avatar"
          name="avatarUrl"
          type="url"
          value={formData.avatarUrl}
          onChange={handleChange}
          placeholder="https://example.com/avatar.jpg"
          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        />
        {errors.avatarUrl && (
          <span className="text-xs text-red-500">{errors.avatarUrl}</span>
        )}

        {/* Khung xem trước ảnh đại diện dạng hình tròn khi URL hợp lệ; ẩn đi nếu link ảnh bị lỗi */}
        {formData.avatarUrl.trim() && !errors.avatarUrl && (
          <div className="mt-2 flex items-center gap-3">
            <img
              src={formData.avatarUrl}
              alt="Avatar preview"
              className="h-12 w-12 rounded-full border border-[var(--border-color)] object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="text-xs text-[var(--text-secondary)]">
              Circular avatar preview
            </span>
          </div>
        )}
      </div>

      {/* Nút gửi form đăng ký */}
      <button
        type="submit"
        className="mt-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
      >
        Register
      </button>

      {/* Liên kết quay lại trang Đăng nhập */}
      <p className="mt-5 border-t border-[var(--border-color)] pt-4 text-center text-sm text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-orange-600 hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
