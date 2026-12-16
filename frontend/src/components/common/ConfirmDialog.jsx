/**
 * Hộp thoại xác nhận dùng chung (Confirmation Modal), thay thế cho window.confirm mặc định.
 * Chủ yếu dùng trước khi xóa công thức để tránh người dùng bấm nhầm.
 */
export default function ConfirmDialog({
  open,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}) {
  // Không render gì ra DOM khi trạng thái open = false
  if (!open) return null;

  return (
    // Lớp phủ mờ toàn màn hình (backdrop) căn giữa hộp thoại
    <div
      className="fixed inset-0 z-50 !mt-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-xl">
        {/* Tiêu đề và nội dung cảnh báo */}
        <h2 id="confirm-dialog-title" className="text-lg font-bold">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">{message}</p>

        {/* Cụm nút Hủy và Xác nhận */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
