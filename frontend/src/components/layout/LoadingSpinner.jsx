/**
 * Component hiển thị vòng xoay chờ (Loading Spinner) khi đang tải dữ liệu từ Mock API.
 * Nhận prop message tùy chỉnh nội dung thông báo bên dưới vòng xoay.
 */
export default function LoadingSpinner({ message = "Loading recipes..." }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-16"
      role="status"
    >
      {/* Vòng tròn tạo hiệu ứng xoay vô hạn bằng class animate-spin của Tailwind */}
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
      <p className="text-sm text-[var(--text-secondary)]">{message}</p>
    </div>
  );
}
