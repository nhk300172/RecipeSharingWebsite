/**
 * Component hiển thị danh sách công thức dưới dạng lưới Responsive (CSS Grid):
 * 1 cột trên điện thoại, 2 cột trên máy tính bảng (sm) và 3 cột trên máy tính (lg).
 * Hiển thị hộp thông báo trống thân thiện nếu danh sách không có công thức nào.
 */
import RecipeItem from "./RecipeItem";

export default function RecipeList({
  recipes,
  onEdit,
  onDelete,
  emptyMessage = "No recipes found yet. Try adding your first dish!",
}) {
  // Trường hợp danh sách rỗng -> hiển thị thông báo thay vì vùng trắng trống
  if (!recipes || recipes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-10 text-center">
        <p className="text-sm text-[var(--text-secondary)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
