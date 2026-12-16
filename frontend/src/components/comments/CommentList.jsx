/**
 * Component hiển thị danh sách bình luận của công thức (CommentList).
 * - Hiển thị ảnh đại diện tròn (hoặc chữ cái đầu), tên người bình luận, mốc thời gian và nội dung.
 * - Hiển thị nút Xóa bình luận đối với chủ bình luận hoặc tài khoản Admin, có hộp thoại xác nhận ConfirmDialog.
 */
import { useState } from "react";
import { FiMessageSquare, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";
import { isAdmin } from "../../utils/authHelpers";
import ConfirmDialog from "../common/ConfirmDialog";

/**
 * Định dạng chuỗi thời gian ISO (vd: "2026-12-11T14:30:00.000Z") sang dạng dễ đọc.
 */
function formatTimestamp(isoString) {
  if (!isoString) return "Just now";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Kiểm tra người dùng hiện tại có quyền xóa bình luận này hay không:
 * - Trả về true nếu là Admin HOẶC là tác giả của bình luận (ưu tiên so khớp theo userId từ PostgreSQL).
 */
function canDeleteComment(comment, user) {
  if (!comment || !user) return false;
  if (isAdmin(user)) return true;

  if (comment.userId && user.id) {
    return String(comment.userId) === String(user.id);
  }

  if (comment.authorEmail && user.email) {
    return comment.authorEmail.toLowerCase() === user.email.toLowerCase();
  }

  return false;
}

export default function CommentList({ recipeId, comments = [] }) {
  const { user } = useAuth();
  const { deleteComment } = useRecipes();

  // Lưu bình luận đang chờ xác nhận xóa trong hộp thoại ConfirmDialog
  const [deletingComment, setDeletingComment] = useState(null);
  // Khóa thao tác trong lúc đang gửi yêu cầu DELETE lên Backend
  const [submitting, setSubmitting] = useState(false);
  // Lưu thông báo lỗi nếu xóa thất bại (ví dụ lỗi mạng hoặc không đủ quyền 403)
  const [error, setError] = useState("");

  // Xử lý xác nhận xóa bình luận qua API DELETE /api/recipes/:id/comments/:commentId
  const handleConfirmDelete = async () => {
    if (!deletingComment || !recipeId || submitting) return;

    setSubmitting(true);
    setError("");
    try {
      await deleteComment(recipeId, deletingComment.id);
      setDeletingComment(null);
    } catch (err) {
      setError(err.message || "Could not delete comment. Please try again.");
      setDeletingComment(null);
    } finally {
      setSubmitting(false);
    }
  };

  // Hiển thị thông báo trống nhẹ nhàng nếu công thức chưa có bình luận nào
  if (!comments || comments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] p-6 text-center">
        <FiMessageSquare
          size={22}
          className="mx-auto text-[var(--text-secondary)] opacity-60"
        />
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          No comments yet. Be the first to share your thoughts on this recipe!
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Thông báo lỗi (nếu thao tác xóa bình luận thất bại) */}
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <ul className="space-y-3">
        {comments.map((comment, idx) => {
          const displayName = comment.username || "Guest";
          const initial = displayName.charAt(0).toUpperCase();
          // Chỉ hiện nút xóa khi có recipeId, comment.id và người dùng là chủ bình luận hoặc Admin
          const allowDelete =
            Boolean(recipeId && comment.id) && canDeleteComment(comment, user);

          return (
            <li
              key={comment.id || `${displayName}-${idx}`}
              className="flex gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4"
            >
              {/* Ảnh đại diện tròn của người bình luận (dự phòng bằng chữ cái đầu nếu không có URL) */}
              {comment.avatarUrl ? (
                <img
                  src={comment.avatarUrl}
                  alt={displayName}
                  className="h-10 w-10 shrink-0 rounded-full border border-[var(--border-color)] object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                  {initial}
                </div>
              )}

              {/* Nội dung bình luận + tên tác giả + thời gian đăng + nút Xóa (nếu có quyền) */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold">{displayName}</span>
                  <div className="flex items-center gap-2">
                    <time
                      dateTime={comment.timestamp}
                      className="text-xs text-[var(--text-secondary)]"
                    >
                      {formatTimestamp(comment.timestamp)}
                    </time>

                    {allowDelete && (
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setDeletingComment(comment);
                        }}
                        disabled={submitting}
                        aria-label="Delete comment"
                        title="Delete comment"
                        className="rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--text-primary)]">
                  {comment.text}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Hộp thoại xác nhận xóa bình luận dùng chung giao diện ConfirmDialog của toàn app */}
      <ConfirmDialog
        open={Boolean(deletingComment)}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmLabel={submitting ? "Deleting..." : "Delete Comment"}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingComment(null)}
      />
    </>
  );
}
