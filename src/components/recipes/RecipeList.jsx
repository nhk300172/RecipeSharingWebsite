/**
 * Component hiển thị danh sách công thức dưới dạng lưới Responsive (CSS Grid).
 * Cho phép tùy biến số cột qua prop gridClassName (mặc định 1 cột mobile, 2 cột tablet, 3 cột desktop).
 */
import RecipeItem from "./RecipeItem";

export default function RecipeList({
  recipes,
  onEdit,
  onDelete,
  emptyMessage = "No recipes found yet. Try adding your first dish!",
  gridClassName = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
}) {
  // Trường hợp danh sách rỗng -> hiển thị khung thông báo thân thiện
  if (!recipes || recipes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-10 text-center">
        <p className="text-sm text-[var(--text-secondary)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`grid gap-5 ${gridClassName}`}>
      {recipes.map((recipe) => (
        <RecipeItem
          key={recipe.id}
          recipe={recipe}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
