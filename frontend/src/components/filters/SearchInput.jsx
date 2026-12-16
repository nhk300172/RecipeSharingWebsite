/**
 * Thanh tìm kiếm công thức theo thời gian thực (SearchInput).
 * Tìm kiếm đồng thời trên tiêu đề, mô tả và danh sách nguyên liệu;
 * tự động ghi nhận lịch sử từ khóa (debounce 600ms) vào RecipeContext phục vụ gợi ý món ăn.
 */
import { useEffect, useRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";

export default function SearchInput({ value, onChange, onSearchCommit }) {
  // Lưu ID bộ đếm thời gian (debounce) để chỉ lưu từ khóa sau khi người dùng ngừng gõ
  const debounceTimerRef = useRef(null);

  // Dọn dẹp bộ đếm khi component bị gỡ khỏi màn hình để tránh rò rỉ bộ nhớ
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Cập nhật từ khóa lọc ngay lập tức và đặt lịch ghi nhận lịch sử tìm kiếm sau 600ms
  const handleInputChange = (e) => {
    const nextValue = e.target.value;
    onChange(nextValue);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (onSearchCommit && nextValue.trim().length >= 2) {
      debounceTimerRef.current = setTimeout(() => {
        onSearchCommit(nextValue.trim());
      }, 600);
    }
  };

  // Nếu người dùng bấm phím Enter thì ghi nhận từ khóa tìm kiếm ngay lập tức
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && onSearchCommit && value.trim().length >= 2) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      onSearchCommit(value.trim());
    }
  };

  // Xóa trắng ô tìm kiếm
  const handleClear = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    onChange("");
  };

  return (
    <div className="relative flex-1">
      {/* Biểu tượng kính lúp bên trái */}
      <FiSearch
        size={17}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
      />

      <input
        type="search"
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Search by title, description, or ingredient (e.g., salmon, garlic)..."
        aria-label="Search recipes"
        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-9 text-sm shadow-sm transition-colors focus:border-orange-500 focus:outline-none"
      />

      {/* Nút xóa nhanh từ khóa (chỉ hiện khi ô tìm kiếm có chữ) */}
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-secondary)] hover:bg-slate-100 hover:text-[var(--text-primary)] dark:hover:bg-slate-800"
        >
          <FiX size={16} />
        </button>
      )}
    </div>
  );
}
