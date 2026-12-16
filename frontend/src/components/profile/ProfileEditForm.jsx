/**
 * Biểu mẫu chỉnh sửa thông tin hồ sơ người dùng (username, ảnh đại diện, sở thích ăn uống).
 * Kiểm tra hợp lệ phía client trước khi gửi bất đồng bộ qua AuthContext.updateProfile (PATCH /api/auth/me).
 */
import { useState } from "react";
import { DIETARY_OPTIONS } from "../../utils/constants";
import { validateProfileForm } from "../../utils/validators";

export default function ProfileEditForm({ user, onSave, onCancel }) {
  // Khởi tạo giá trị form từ hồ sơ người dùng hiện tại
  const [formData, setFormData] = useState({
    username: user.username || "",
    avatarUrl: user.avatarUrl || "",
    dietaryPreferences: user.dietaryPreferences
      ? [...user.dietaryPreferences]
      : [],
  });
  // Lưu lỗi validation của từng trường
  const [errors, setErrors] = useState({});
  // Lưu lỗi trả về từ Backend (nếu có)
  const [serverError, setServerError] = useState("");
  // Trạng thái đang lưu hồ sơ xuống Database
  const [saving, setSaving] = useState(false);

  // Cập nhật trường nhập liệu và xóa cảnh báo lỗi cũ
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  // Bật/tắt một sở thích ăn uống trong mảng dietaryPreferences
  const togglePreference = (value) => {
    setFormData((prev) => {
      const exists = prev.dietaryPreferences.includes(value);
      return {
        ...prev,
        dietaryPreferences: exists
          ? prev.dietaryPreferences.filter((item) => item !== value)
          : [...prev.dietaryPreferences, value],
      };
    });
  };

  // Kiểm tra dữ liệu hợp lệ và gọi bất đồng bộ callback onSave từ ProfilePage
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateProfileForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    const result = await onSave(formData);
    setSaving(false);

    if (result && !result.ok) {
      setServerError(result.error || "Could not update profile.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold">Edit Profile Details</h2>

      {/* Khung báo lỗi chung trả về từ Backend */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300"
        >
          {serverError}
        </div>
      )}

      {/* 2 ô nhập Username và đường dẫn Ảnh đại diện */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-username"
            className="mb-1 block text-sm font-medium"
          >
            Username
          </label>
          <input
            id="profile-username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
          />
          {errors.username && (
            <p className="mt-1 text-xs text-red-500">{errors.username}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-avatar"
            className="mb-1 block text-sm font-medium"
          >
            Profile Picture URL
          </label>
          <input
            id="profile-avatar"
            name="avatarUrl"
            type="url"
            value={formData.avatarUrl}
            onChange={handleChange}
            placeholder="https://example.com/avatar.jpg"
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
          />
          {errors.avatarUrl && (
            <p className="mt-1 text-xs text-red-500">{errors.avatarUrl}</p>
          )}
        </div>
      </div>

      {/* Bộ nút chọn nhiều chế độ ăn uống yêu thích */}
      <div>
        <span className="mb-2 block text-sm font-medium">
          Dietary Preferences
        </span>
        <div className="flex flex-wrap gap-2">
          {DIETARY_OPTIONS.map((opt) => {
            const active = formData.dietaryPreferences.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => togglePreference(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-orange-600 bg-orange-600 text-white"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-orange-500"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nút Hủy và Lưu hồ sơ */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-60 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
