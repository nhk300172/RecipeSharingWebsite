/**
 * Component chính của trang Lập thực đơn tuần (MealPlanner).
 * - Quản lý toàn bộ trạng thái kéo thả qua DragDropContext (@hello-pangea/dnd):
 *   + Kéo công thức từ Kho công thức (RECIPE_BANK) thả vào bất kỳ ngày nào.
 *   + Kéo sắp xếp lại thứ tự bữa ăn trong cùng một ngày.
 *   + Kéo di chuyển bữa ăn từ ngày này sang ngày khác.
 * - Hỗ trợ thêm nhanh bằng nút bấm (+ Add) cho trải nghiệm mượt trên điện thoại.
 * - Tính tổng Calories, Protein, Fat, Carbs cả tuần tự động và lưu bền vững qua RecipeContext.
 */
import { useMemo, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { FiCalendar, FiMenu, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import { useRecipes } from "../../context/RecipeContext";
import {
  EMPTY_WEEK_PLAN,
  WEEK_DAYS,
  calculateWeeklyNutrition,
  createMealEntry,
} from "../../utils/mealPlanHelpers";
import ConfirmDialog from "../common/ConfirmDialog";
import CalendarView from "./CalendarView";

// Mã Droppable dành riêng cho kho công thức nguồn (không cho thả ngược vào đây)
const RECIPE_BANK_ID = "RECIPE_BANK";

export default function MealPlanner() {
  const { recipes, mealPlan, setMealPlan } = useRecipes();

  // Từ khóa lọc nhanh trong kho công thức phía trên lịch tuần
  const [bankSearch, setBankSearch] = useState("");
  // Ngày mặc định khi người dùng bấm nút "+ Add" nhanh thay vì kéo thả
  const [quickAddDay, setQuickAddDay] = useState("Monday");
  // Trạng thái mở hộp thoại xác nhận khi bấm xóa toàn bộ lịch tuần
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  // Lọc danh sách công thức hiển thị trong kho kéo thả
  const bankRecipes = useMemo(() => {
    const keyword = bankSearch.trim().toLowerCase();
    if (!keyword) return recipes;
    return recipes.filter(
      (r) =>
        r.title?.toLowerCase().includes(keyword) ||
        r.category?.toLowerCase().includes(keyword),
    );
  }, [recipes, bankSearch]);

  // Tự động tính tổng Calories, Protein, Fat, Carbs của cả 7 ngày
  const weeklyTotals = useMemo(
    () => calculateWeeklyNutrition(mealPlan, recipes),
    [mealPlan, recipes],
  );

  /**
   * Thêm một công thức vào cuối danh sách của ngày được chọn (dùng cho nút "+ Add" nhanh).
   */
  const handleQuickAdd = (recipeId) => {
    const newEntry = createMealEntry(recipeId);
    setMealPlan((prev) => ({
      ...prev,
      [quickAddDay]: [...(prev[quickAddDay] || []), newEntry],
    }));
  };

  /**
   * Gỡ một bữa ăn cụ thể khỏi một ngày theo entryId.
   */
  const handleRemoveMeal = (day, entryId) => {
    setMealPlan((prev) => ({
      ...prev,
      [day]: (prev[day] || []).filter((item) => item.entryId !== entryId),
    }));
  };

  /**
   * Xóa sạch toàn bộ lịch thực đơn 7 ngày sau khi người dùng xác nhận.
   */
  const handleClearWeek = () => {
    setMealPlan(EMPTY_WEEK_PLAN);
    setClearConfirmOpen(false);
  };

  /**
   * Xử lý sự kiện hoàn tất kéo thả của @hello-pangea/dnd cho 3 kịch bản:
   * 1. Kéo từ RECIPE_BANK thả vào một ngày -> sao chép tạo mục bữa ăn mới tại đúng vị trí thả.
   * 2. Kéo sắp xếp lại thứ tự các món trong cùng một ngày.
   * 3. Kéo di chuyển món ăn từ ngày này sang ngày khác.
   */
  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // Bỏ qua nếu thả ra ngoài vùng hợp lệ hoặc thả ngược vào kho công thức
    if (!destination || destination.droppableId === RECIPE_BANK_ID) return;

    // Bỏ qua nếu vị trí thả trùng y hệt vị trí ban đầu
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Trường hợp 1: Kéo từ Kho công thức vào một ngày trên lịch
    if (source.droppableId === RECIPE_BANK_ID) {
      const rawRecipeId = draggableId.replace("bank-", "");
      const matchedRecipe = recipes.find((r) => String(r.id) === rawRecipeId);
      if (!matchedRecipe) return;

      const newEntry = createMealEntry(matchedRecipe.id);
      const targetDay = destination.droppableId;

      setMealPlan((prev) => {
        const nextDayList = [...(prev[targetDay] || [])];
        nextDayList.splice(destination.index, 0, newEntry);
        return { ...prev, [targetDay]: nextDayList };
      });
      return;
    }

    // Trường hợp 2: Sắp xếp lại thứ tự bữa ăn trong cùng một ngày
    if (source.droppableId === destination.droppableId) {
      const day = source.droppableId;
      setMealPlan((prev) => {
        const nextList = [...(prev[day] || [])];
        const [movedItem] = nextList.splice(source.index, 1);
        if (!movedItem) return prev;
        nextList.splice(destination.index, 0, movedItem);
        return { ...prev, [day]: nextList };
      });
      return;
    }

    // Trường hợp 3: Di chuyển bữa ăn từ ngày này sang ngày khác
    const fromDay = source.droppableId;
    const toDay = destination.droppableId;

    setMealPlan((prev) => {
      const sourceList = [...(prev[fromDay] || [])];
      const destList = [...(prev[toDay] || [])];
      const [movedItem] = sourceList.splice(source.index, 1);
      if (!movedItem) return prev;
      destList.splice(destination.index, 0, movedItem);
      return {
        ...prev,
        [fromDay]: sourceList,
        [toDay]: destList,
      };
    });
  };

  return (
    <section className="space-y-6">
      {/* Tiêu đề trang và nút xóa toàn bộ lịch tuần */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <FiCalendar className="text-orange-600" />
            <span>Weekly Meal Planner</span>
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Drag recipes onto any day, reorder meals within a day, or move them
            across the week.
          </p>
        </div>

        {weeklyTotals.mealCount > 0 && (
          <button
            type="button"
            onClick={() => setClearConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/40"
          >
            <FiTrash2 size={15} />
            <span>Clear Week</span>
          </button>
        )}
      </div>

      {/* Bảng tổng hợp dinh dưỡng tự động cho cả tuần (5 thẻ chỉ số) */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold">Weekly Nutritional Summary</h2>
          <span className="text-xs text-[var(--text-secondary)]">
            Calculated per serving across all scheduled meals
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-xl bg-[var(--bg-primary)] p-3 text-center">
            <p className="text-xl font-bold">{weeklyTotals.mealCount}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Planned Meals
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-primary)] p-3 text-center">
            <p className="text-xl font-bold text-orange-600">
              {weeklyTotals.calories}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Total kcal</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-primary)] p-3 text-center">
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {weeklyTotals.protein}g
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Protein</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-primary)] p-3 text-center">
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
              {weeklyTotals.fat}g
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Fat</p>
          </div>
          <div className="col-span-2 rounded-xl bg-[var(--bg-primary)] p-3 text-center sm:col-span-1">
            <p className="text-xl font-bold text-sky-600 dark:text-sky-400">
              {weeklyTotals.carbs}g
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Carbs</p>
          </div>
        </div>
      </div>

      {/* Vùng DragDropContext bao trọn cả Kho công thức nguồn lẫn Lưới 7 ngày */}
      <DragDropContext onDragEnd={handleDragEnd}>
        {/* Kho công thức nguồn: hỗ trợ kéo trực tiếp xuống lịch hoặc chọn ngày rồi bấm + */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Recipe Library</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Drag any card below onto a day, or click <strong>+</strong> to
                quick-add.
              </p>
            </div>

            {/* Ô tìm nhanh trong kho + menu chọn ngày thêm nhanh */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <FiSearch
                  size={14}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                />
                <input
                  type="search"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Filter recipes..."
                  aria-label="Filter recipe library"
                  className="w-44 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] py-1.5 pl-8 pr-2.5 text-xs focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <label
                  htmlFor="quick-add-day"
                  className="text-[var(--text-secondary)]"
                >
                  Quick-add to:
                </label>
                <select
                  id="quick-add-day"
                  value={quickAddDay}
                  onChange={(e) => setQuickAddDay(e.target.value)}
                  className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs font-medium focus:border-orange-500 focus:outline-none"
                >
                  {WEEK_DAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Hàng công thức cuộn ngang (direction="horizontal" để @hello-pangea/dnd chạy mượt nhất) */}
          <Droppable
            droppableId={RECIPE_BANK_ID}
            direction="horizontal"
            isDropDisabled={true}
          >
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex gap-3 overflow-x-auto pb-2"
              >
                {bankRecipes.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--text-secondary)]">
                    No recipes match &ldquo;{bankSearch}&rdquo;.
                  </p>
                ) : (
                  bankRecipes.map((recipe, index) => (
                    <Draggable
                      key={`bank-${recipe.id}`}
                      draggableId={`bank-${recipe.id}`}
                      index={index}
                    >
                      {(dragProvided, dragSnapshot) => (
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                          className={`flex w-52 shrink-0 items-center gap-2 rounded-xl border bg-[var(--bg-primary)] p-2.5 text-xs transition-shadow ${
                            dragSnapshot.isDragging
                              ? "cursor-grabbing border-orange-500 shadow-lg ring-2 ring-orange-400/50"
                              : "cursor-grab border-[var(--border-color)] hover:border-orange-400"
                          }`}
                        >
                          <FiMenu
                            size={13}
                            className="shrink-0 text-[var(--text-secondary)] opacity-70"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">
                              {recipe.title}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              {recipe.category} ·{" "}
                              {recipe.nutritionalInfo?.calories ?? 0} kcal
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(recipe.id)}
                            title={`Add ${recipe.title} to ${quickAddDay}`}
                            aria-label={`Add ${recipe.title} to ${quickAddDay}`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-orange-600 text-white transition-colors hover:bg-orange-700"
                          >
                            <FiPlus size={14} />
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>

        {/* Lưới lịch 7 ngày trong tuần */}
        <CalendarView
          mealPlan={mealPlan}
          recipes={recipes}
          onRemoveMeal={handleRemoveMeal}
        />
      </DragDropContext>

      {/* Hộp thoại xác nhận xóa sạch lịch thực đơn cả tuần */}
      <ConfirmDialog
        open={clearConfirmOpen}
        title="Clear Weekly Meal Plan"
        message="Are you sure you want to remove all scheduled meals from your 7-day plan?"
        confirmLabel="Clear All Meals"
        onConfirm={handleClearWeek}
        onCancel={() => setClearConfirmOpen(false)}
      />
    </section>
  );
}
