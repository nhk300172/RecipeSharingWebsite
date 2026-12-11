/**
 * Menu chọn tiêu chí sắp xếp danh sách công thức (SortDropdown).
 * Hỗ trợ sắp xếp theo ngày tạo (mới/cũ nhất), đánh giá (cao/thấp nhất) và tên (A-Z / Z-A).
 */
import { SORT_OPTIONS } from "../../utils/recipeFilters";

export default function SortDropdown({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="recipe-sort"
        className="shrink-0 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
      >
        Sort by
      </label>
      <select
        id="recipe-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-medium shadow-sm focus:border-orange-500 focus:outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
