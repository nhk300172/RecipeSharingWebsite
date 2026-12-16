/**
 * Lưới lịch 7 ngày trong tuần (CalendarView) hỗ trợ kéo thả bằng @hello-pangea/dnd.
 * - Mỗi ngày là một Droppable hiển thị hiệu ứng nổi bật khi người dùng kéo công thức vào.
 * - Mỗi món đã xếp là một Draggable cho phép đổi thứ tự trong ngày hoặc kéo sang ngày khác.
 * - Tự động hiển thị tổng Calories riêng cho từng ngày.
 */
import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Link } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import {
  WEEK_DAYS,
  calculateNutritionTotals,
} from "../../utils/mealPlanHelpers";

export default function CalendarView({ mealPlan, recipes, onRemoveMeal }) {
  // Tạo Map tra cứu nhanh thông tin công thức theo ID (O(1))
  const recipeMap = new Map(recipes.map((r) => [String(r.id), r]));

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {WEEK_DAYS.map((day) => {
        const dayEntries = mealPlan[day] || [];
        // Tính tổng dinh dưỡng riêng của ngày hiện tại để hiện trên đầu cột
        const dayTotals = calculateNutritionTotals(dayEntries, recipes);

        return (
          <div
            key={day}
            className="flex flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm"
          >
            {/* Phần đầu cột ngày: Tên thứ + số lượng món + tổng kcal trong ngày */}
            <div className="border-b border-[var(--border-color)] px-3 py-2.5">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-sm font-bold">{day}</h3>
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                  {dayTotals.mealCount}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {dayTotals.calories} kcal · {dayTotals.protein}g protein
              </p>
            </div>

            {/* Vùng thả công thức (Droppable) cho từng ngày */}
            <Droppable droppableId={day}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex min-h-[210px] flex-1 flex-col gap-2 rounded-b-2xl p-2.5 transition-colors duration-200 ${
                    snapshot.isDraggingOver
                      ? "bg-orange-50 ring-2 ring-inset ring-orange-400 dark:bg-orange-950/30"
                      : "bg-[var(--bg-primary)]/40"
                  }`}
                >
                  {/* Hiển thị gợi ý vùng thả khi ngày chưa có món nào */}
                  {dayEntries.length === 0 && !snapshot.isDraggingOver && (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-4 text-center text-xs text-[var(--text-secondary)]">
                      Drop a recipe here
                    </div>
                  )}

                  {/* Danh sách các món đã xếp trong ngày (có thể kéo đổi vị trí hoặc chuyển ngày) */}
                  {dayEntries.map((entry, index) => {
                    const recipe = recipeMap.get(String(entry.recipeId));
                    // Bỏ qua an toàn nếu công thức gốc đã bị xóa
                    if (!recipe) return null;

                    return (
                      <Draggable
                        key={entry.entryId}
                        draggableId={entry.entryId}
                        index={index}
                      >
                        {(dragProvided, dragSnapshot) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            {...dragProvided.dragHandleProps}
                            className={`group flex items-start gap-2 rounded-xl border bg-[var(--bg-surface)] p-2.5 text-xs transition-shadow ${
                              dragSnapshot.isDragging
                                ? "cursor-grabbing border-orange-500 shadow-lg ring-2 ring-orange-400/50"
                                : "cursor-grab border-[var(--border-color)] hover:border-orange-400"
                            }`}
                          >
                            {/* Biểu tượng tay nắm gợi ý có thể kéo thả */}
                            <FiMenu
                              size={13}
                              className="mt-0.5 shrink-0 text-[var(--text-secondary)] opacity-70"
                            />

                            {/* Tên món (bấm vào xem chi tiết) + danh mục & năng lượng */}
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/recipes/${recipe.id}`}
                                className="line-clamp-2 font-semibold leading-snug hover:text-orange-600"
                              >
                                {recipe.title}
                              </Link>
                              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                                {recipe.category} ·{" "}
                                {recipe.nutritionalInfo?.calories ?? 0} kcal
                              </p>
                            </div>

                            {/* Nút X gỡ món khỏi ngày này */}
                            <button
                              type="button"
                              onClick={() => onRemoveMeal(day, entry.entryId)}
                              aria-label={`Remove ${recipe.title} from ${day}`}
                              className="shrink-0 rounded p-0.5 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                            >
                              <FiX size={14} />
                            </button>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}

                  {/* Giữ khoảng trống mượt khi đang kéo phần tử qua lại */}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        );
      })}
    </div>
  );
}
