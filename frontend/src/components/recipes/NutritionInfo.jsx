/**
 * Component hiển thị thông tin dinh dưỡng trực quan (NutritionInfo).
 * - Hiển thị Calories, Protein, Fat, Carbs bằng thanh tiến trình (visual bars).
 * - Có nút chuyển đổi qua lại giữa "Per Serving" (1 khẩu phần) và "Total Recipe" (cả công thức).
 * - Tự động nhận diện và gắn huy hiệu nổi bật các đặc điểm dinh dưỡng (Low-Calorie, High-Protein...).
 */
import { useState } from "react";

// Ngưỡng tham chiếu dinh dưỡng hằng ngày tiêu chuẩn (2000 kcal) dùng để vẽ độ dài thanh trực quan
const DAILY_REFERENCE = {
  calories: 2000,
  protein: 50,
  fat: 70,
  carbs: 275,
};

/**
 * Tự động tổng hợp các huy hiệu dinh dưỡng nổi bật dựa trên chỉ số mỗi khẩu phần
 * và kết hợp với mảng dietaryTags có sẵn của công thức (không bị trùng lặp).
 */
function buildDietaryBadges(nutritionalInfo, dietaryTags = []) {
  const badges = new Set();

  if (nutritionalInfo.calories <= 400) badges.add("Low-Calorie");
  if (nutritionalInfo.protein >= 20) badges.add("High-Protein");
  if (nutritionalInfo.fat <= 10) badges.add("Low-Fat");
  if (nutritionalInfo.carbs <= 25) badges.add("Low-Carb");

  // Định dạng lại các thẻ từ dietaryTags (vd: "gluten-free" -> "Gluten-Free")
  dietaryTags.forEach((tag) => {
    const formatted = tag
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("-");
    badges.add(formatted);
  });

  return Array.from(badges);
}

export default function NutritionInfo({
  nutritionalInfo,
  servings = 1,
  dietaryTags = [],
}) {
  // Chế độ hiển thị: "serving" (trên 1 khẩu phần) hoặc "total" (tổng cả công thức)
  const [viewMode, setViewMode] = useState("serving");

  if (!nutritionalInfo) return null;

  // Hệ số nhân: 1 nếu xem theo khẩu phần, nhân với số khẩu phần nếu xem toàn bộ công thức
  const safeServings = Math.max(1, Number(servings) || 1);
  const multiplier = viewMode === "total" ? safeServings : 1;

  // Tính toán 4 chỉ số dinh dưỡng theo chế độ đang chọn
  const calories = Math.round(
    (Number(nutritionalInfo.calories) || 0) * multiplier,
  );
  const protein = Math.round(
    (Number(nutritionalInfo.protein) || 0) * multiplier,
  );
  const fat = Math.round((Number(nutritionalInfo.fat) || 0) * multiplier);
  const carbs = Math.round((Number(nutritionalInfo.carbs) || 0) * multiplier);

  // Danh sách các thanh dinh dưỡng sẽ render kèm màu sắc phân biệt từng nhóm chất
  const metrics = [
    {
      key: "calories",
      label: "Calories",
      value: calories,
      unit: "kcal",
      reference: DAILY_REFERENCE.calories,
      barColor: "bg-orange-500",
      textColor: "text-orange-600 dark:text-orange-400",
    },
    {
      key: "protein",
      label: "Protein",
      value: protein,
      unit: "g",
      reference: DAILY_REFERENCE.protein,
      barColor: "bg-emerald-500",
      textColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      key: "fat",
      label: "Fat",
      value: fat,
      unit: "g",
      reference: DAILY_REFERENCE.fat,
      barColor: "bg-amber-500",
      textColor: "text-amber-600 dark:text-amber-400",
    },
    {
      key: "carbs",
      label: "Carbs",
      value: carbs,
      unit: "g",
      reference: DAILY_REFERENCE.carbs,
      barColor: "bg-sky-500",
      textColor: "text-sky-600 dark:text-sky-400",
    },
  ];

  // Danh sách huy hiệu đặc điểm dinh dưỡng nổi bật
  const badges = buildDietaryBadges(nutritionalInfo, dietaryTags);

  return (
    <section className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-5">
      {/* Tiêu đề khối + bộ nút gạt Per Serving / Total */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">Nutritional Information</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {viewMode === "serving"
              ? "Values shown for 1 serving (% of 2,000 kcal daily reference)"
              : `Total recipe values across all ${safeServings} servings`}
          </p>
        </div>

        {/* Nút chuyển đổi chế độ xem 1 khẩu phần <-> Tổng cả món */}
        <div
          className="inline-flex rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-0.5 text-xs font-semibold"
          role="group"
          aria-label="Toggle nutrition serving mode"
        >
          <button
            type="button"
            onClick={() => setViewMode("serving")}
            className={`rounded-md px-3 py-1 transition-colors ${
              viewMode === "serving"
                ? "bg-orange-600 text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Per Serving
          </button>
          <button
            type="button"
            onClick={() => setViewMode("total")}
            className={`rounded-md px-3 py-1 transition-colors ${
              viewMode === "total"
                ? "bg-orange-600 text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Total ({safeServings})
          </button>
        </div>
      </div>

      {/* Hàng huy hiệu nổi bật đặc điểm dinh dưỡng (Low-Calorie, High-Protein, ...) */}
      {badges.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
            >
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* 4 thanh tiến trình trực quan cho Calories, Protein, Fat và Carbs */}
      <div className="mt-4 space-y-3">
        {metrics.map((item) => {
          const percent = Math.round((item.value / item.reference) * 100);
          // Giới hạn chiều rộng thanh tối đa 100% để không bị tràn khỏi khung
          const barWidth = Math.min(100, percent);

          return (
            <div key={item.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold">{item.label}</span>
                <span className="text-[var(--text-secondary)]">
                  <strong className={`font-bold ${item.textColor}`}>
                    {item.value} {item.unit}
                  </strong>{" "}
                  ({percent}% DV)
                </span>
              </div>

              {/* Thanh nền xám + thanh màu thể hiện tỷ lệ */}
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
