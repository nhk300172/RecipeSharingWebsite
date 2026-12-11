/**
 * Thanh bộ lọc đa tiêu chí (FilterBar) đặt trong Sidebar của trang chủ.
 * Cho phép lọc đồng thời theo: Danh mục, Thời gian nấu, Số khẩu phần,
 * Sở thích ăn uống (Dietary Tags) và Chỉ xem món Yêu thích.
 */
import { FiFilter, FiRotateCcw } from "react-icons/fi";
import { DIETARY_OPTIONS, RECIPE_CATEGORIES } from "../../utils/constants";
import {
  COOKING_TIME_OPTIONS,
  SERVINGS_OPTIONS,
  countActiveFilters,
} from "../../utils/recipeFilters";

export default function FilterBar({
  filters,
  onChange,
  onReset,
  showFavoritesToggle = false,
}) {
  // Đếm tổng số điều kiện lọc đang bật để hiện nút Reset khi cần
  const activeCount = countActiveFilters(filters);

  // Cập nhật một thuộc tính đơn lẻ trong đối tượng filters
  const updateField = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  // Bật/tắt một nhãn chế độ ăn uống (hỗ trợ chọn kết hợp nhiều nhãn cùng lúc)
  const toggleDietaryTag = (tagValue) => {
    const exists = filters.dietaryTags.includes(tagValue);
    const nextTags = exists
      ? filters.dietaryTags.filter((t) => t !== tagValue)
      : [...filters.dietaryTags, tagValue];
    updateField("dietaryTags", nextTags);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
      {/* Tiêu đề bộ lọc và nút đặt lại về mặc định */}
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <FiFilter size={15} className="text-orange-600" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="rounded-full bg-orange-600 px-2 py-0.5 text-[11px] font-semibold text-white">
              {activeCount}
            </span>
          )}
        </h2>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
          >
            <FiRotateCcw size={12} />
            Reset
          </button>
        )}
      </div>

      {/* 1. Lọc theo danh mục món ăn (dạng các nút chọn nhanh) */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          Category
        </span>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...RECIPE_CATEGORIES].map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateField("category", cat)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-orange-600 bg-orange-600 text-white"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-orange-500"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Lọc theo thời gian nấu tối đa */}
      <div>
        <label
          htmlFor="filter-cooking-time"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
        >
          Cooking Time
        </label>
        <select
          id="filter-cooking-time"
          value={filters.maxTime}
          onChange={(e) => updateField("maxTime", e.target.value)}
          className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        >
          {COOKING_TIME_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* 3. Lọc theo số lượng khẩu phần (servings) */}
      <div>
        <label
          htmlFor="filter-servings"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
        >
          Servings
        </label>
        <select
          id="filter-servings"
          value={filters.servings}
          onChange={(e) => updateField("servings", e.target.value)}
          className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        >
          {SERVINGS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* 4. Lọc theo chế độ ăn uống (chọn nhiều thẻ cùng lúc) */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          Dietary Preferences
        </span>
        <div className="flex flex-wrap gap-1.5">
          {DIETARY_OPTIONS.map((opt) => {
            const active = filters.dietaryTags.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleDietaryTag(opt.value)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-emerald-500"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Tùy chọn chỉ hiển thị món yêu thích (chỉ hiện khi người dùng đã đăng nhập) */}
      {showFavoritesToggle && (
        <label className="flex cursor-pointer items-center gap-2 border-t border-[var(--border-color)] pt-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={filters.onlyFavorites}
            onChange={(e) => updateField("onlyFavorites", e.target.checked)}
            className="h-4 w-4 rounded accent-orange-600"
          />
          <span>Favorites only</span>
        </label>
      )}
    </section>
  );
}
