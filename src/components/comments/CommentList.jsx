/**
 * Component hiển thị danh sách bình luận của công thức (CommentList).
 * Hiển thị ảnh đại diện tròn (hoặc chữ cái đầu), tên người bình luận,
 * mốc thời gian đã định dạng và nội dung bình luận.
 */
import { FiMessageSquare } from "react-icons/fi";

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

export default function CommentList({ comments = [] }) {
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
    <ul className="space-y-3">
      {comments.map((comment, idx) => {
        const displayName = comment.username || "Guest";
        const initial = displayName.charAt(0).toUpperCase();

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

            {/* Nội dung bình luận + tên tác giả + thời gian đăng */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-bold">{displayName}</span>
                <time
                  dateTime={comment.timestamp}
                  className="text-xs text-[var(--text-secondary)]"
                >
                  {formatTimestamp(comment.timestamp)}
                </time>
              </div>
              <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--text-primary)]">
                {comment.text}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
