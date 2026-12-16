/**
 * Biểu mẫu gửi bình luận mới (CommentForm).
 * - Giới hạn tối đa 500 ký tự kèm bộ đếm trực tiếp đổi màu cảnh báo khi gần chạm mốc.
 * - Yêu cầu đăng nhập mới được viết bình luận; khách chưa đăng nhập sẽ thấy nút chuyển tới /login.
 */
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiLock, FiSend } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";

// Giới hạn số ký tự tối đa cho mỗi bình luận theo yêu cầu đề bài
const MAX_COMMENT_LENGTH = 500;

export default function CommentForm({ recipeId }) {
  const { user } = useAuth();
  const { addComment } = useRecipes();
  const location = useLocation();

  // Nội dung bình luận người dùng đang gõ
  const [text, setText] = useState("");
  // Thông báo lỗi nếu để trống hoặc vượt giới hạn
  const [error, setError] = useState("");
  // Cờ khóa nút gửi trong khi đang lưu bình luận
  const [submitting, setSubmitting] = useState(false);

  // Nếu chưa đăng nhập -> hiển thị thẻ mời đăng nhập để giữ đúng phân quyền thực tế
  if (!user) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
        <p className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <FiLock size={15} className="text-orange-600" />
          <span>Please log in to share your cooking tips or comments.</span>
        </p>
        <Link
          to="/login"
          state={{
            from: location.pathname,
            message: "Please log in to post a comment on this recipe.",
          }}
          className="rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
        >
          Log In to Comment
        </Link>
      </div>
    );
  }

  const remaining = MAX_COMMENT_LENGTH - text.length;

  // Xử lý gửi bình luận mới lên Backend (POST /api/recipes/:id/comments) thông qua RecipeContext
  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = text.trim();

    if (!cleaned) {
      setError("Please write a comment before posting.");
      return;
    }

    if (cleaned.length > MAX_COMMENT_LENGTH) {
      setError(`Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      await addComment(recipeId, {
        username: user.username,
        authorEmail: user.email,
        avatarUrl: user.avatarUrl || "",
        text: cleaned,
      });
      setText("");
      setError("");
    } catch (err) {
      setError(err.message || "Could not post comment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
      {/* Tiêu đề nhỏ hiển thị tài khoản đang viết bình luận */}
      <label htmlFor="comment-input" className="block text-sm font-semibold">
        Add a Comment as{" "}
        <span className="text-orange-600">{user.username}</span>
      </label>

      {/* Ô nhập nội dung bình luận (chặn gõ quá 500 ký tự bằng maxLength) */}
      <textarea
        id="comment-input"
        rows={3}
        maxLength={MAX_COMMENT_LENGTH}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (error) setError("");
        }}
        placeholder="Share how this dish turned out, substitutions you tried, or tips for others..."
        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-sm focus:border-orange-500 focus:outline-none"
      />

      {/* Hàng chân form: bộ đếm ký tự trực tiếp + nút đăng bình luận */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span
            className={`text-xs font-medium ${
              remaining <= 30
                ? "text-red-500"
                : remaining <= 100
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-[var(--text-secondary)]"
            }`}
          >
            {text.length} / {MAX_COMMENT_LENGTH} characters ({remaining} left)
          </span>
          {error && <p className="mt-0.5 text-xs text-red-500">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiSend size={14} />
          <span>{submitting ? "Posting..." : "Post Comment"}</span>
        </button>
      </div>
    </form>
  );
}
