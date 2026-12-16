/**
 * Component các nút chia sẻ mạng xã hội và sao chép liên kết (ShareButtons).
 * - Tạo URL chia sẻ duy nhất theo đường dẫn SPA /recipes/:id.
 * - Hỗ trợ chia sẻ nhanh lên Twitter (X), Facebook và Copy Link kèm thông báo Toast.
 */
import { useEffect, useRef, useState } from "react";
import { FaFacebookF, FaTwitter } from "react-icons/fa";
import { FiCheck, FiCopy, FiShare2 } from "react-icons/fi";

export default function ShareButtons({ recipeId, recipeTitle }) {
  // Trạng thái hiển thị biểu tượng "Đã sao chép" và thông báo Toast nổi
  const [copied, setCopied] = useState(false);
  // Lưu ID bộ đếm thời gian để tự ẩn Toast sau 2.5 giây và dọn dẹp khi unmount
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Đường dẫn trực tiếp tới trang chi tiết công thức hiện tại
  const shareUrl = `${window.location.origin}/recipes/${recipeId}`;
  const shareText = `Check out this delicious recipe: ${recipeTitle}!`;

  // Liên kết mở hộp thoại chia sẻ chuẩn của Twitter (X) và Facebook
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText,
  )}&url=${encodeURIComponent(shareUrl)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl,
  )}`;

  /**
   * Sao chép URL công thức vào bộ nhớ tạm (Clipboard) và bật thông báo Toast trong 2.5 giây.
   * Có nhánh dự phòng nếu trình duyệt chặn Clipboard API ở môi trường không có HTTPS.
   */
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const tempInput = document.createElement("input");
      tempInput.value = shareUrl;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
    }

    setCopied(true);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
      {/* Nhãn khu vực chia sẻ */}
      <div className="flex items-center gap-2 text-sm font-bold">
        <FiShare2 size={16} className="text-orange-600" />
        <span>Share This Recipe</span>
      </div>

      {/* Nhóm 3 nút: Twitter (X), Facebook và Copy Link */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={twitterHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Twitter"
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-600"
        >
          <FaTwitter size={13} />
          <span>Twitter</span>
        </a>

        <a
          href={facebookHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <FaFacebookF size={13} />
          <span>Facebook</span>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            copied
              ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-orange-500 hover:text-orange-600"
          }`}
        >
          {copied ? <FiCheck size={14} /> : <FiCopy size={14} />}
          <span>{copied ? "Copied!" : "Copy Link"}</span>
        </button>
      </div>

      {/* Thông báo Toast nổi ở góc dưới bên phải màn hình khi sao chép liên kết thành công */}
      {copied && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:bg-emerald-600"
        >
          <FiCheck size={16} />
          <span>Recipe link copied to clipboard!</span>
        </div>
      )}
    </div>
  );
}
