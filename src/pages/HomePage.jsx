/**
 * Trang chủ ứng với route "/".
 * Hiển thị banner chào mừng người dùng đã đăng nhập, nút thêm công thức mới,
 * lưới danh sách công thức cùng các modal Tạo/Sửa (RecipeForm) và Xác nhận xóa (ConfirmDialog).
 */
import { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import LoadingSpinner from "../components/layout/LoadingSpinner";
import ConfirmDialog from "../components/common/ConfirmDialog";
import RecipeForm from "../components/recipes/RecipeForm";
import RecipeList from "../components/recipes/RecipeList";

export default function HomePage() {
  const { user } = useAuth();
  const { recipes, loading, addRecipe, editRecipe, deleteRecipe } =
    useRecipes();

  // Trạng thái đóng/mở modal RecipeForm
  const [formOpen, setFormOpen] = useState(false);
  // Lưu công thức đang được chọn để sửa (nếu = null nghĩa là đang tạo món mới)
  const [editingRecipe, setEditingRecipe] = useState(null);
  // Lưu công thức đang chờ xác nhận xóa trong ConfirmDialog
  const [deletingRecipe, setDeletingRecipe] = useState(null);

  // Mở modal ở chế độ Tạo công thức mới
  const openCreateForm = () => {
    setEditingRecipe(null);
    setFormOpen(true);
  };

  // Mở modal ở chế độ Chỉnh sửa và truyền dữ liệu món cần sửa vào
  const openEditForm = (recipe) => {
    setEditingRecipe(recipe);
    setFormOpen(true);
  };

  // Xử lý lưu dữ liệu từ RecipeForm (phân nhánh giữa cập nhật món cũ và thêm món mới)
  const handleFormSubmit = async (payload) => {
    if (editingRecipe) {
      await editRecipe(editingRecipe.id, payload);
    } else {
      // Gắn thêm thông tin tác giả (username và email) để thống kê chính xác ở ProfilePage
      await addRecipe({
        ...payload,
        author: user ? user.username : "Guest Chef",
        authorEmail: user ? user.email : "",
      });
    }
    setFormOpen(false);
    setEditingRecipe(null);
  };

  // Thực thi xóa công thức sau khi người dùng bấm xác nhận trong hộp thoại
  const handleConfirmDelete = async () => {
    if (!deletingRecipe) return;
    await deleteRecipe(deletingRecipe.id);
    setDeletingRecipe(null);
  };

  // Hiển thị vòng xoay chờ trong lúc đang tải danh sách công thức ban đầu
  if (loading) return <LoadingSpinner />;

  return (
    <section className="space-y-6">
      {/* Banner chào mừng kèm ảnh đại diện tròn khi người dùng đã đăng nhập */}
      {user && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900/50 dark:bg-orange-950/30">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="h-14 w-14 rounded-full border-2 border-orange-500 object-cover"
              />
            ) : (
              // Nếu không có ảnh đại diện -> hiện vòng tròn chứa chữ cái đầu của username
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-600 text-xl font-bold text-white">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold">
                Welcome back, {user.username}!
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Ready to cook, rate, or share a new recipe today?
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Thanh tiêu đề danh sách và nút mở modal thêm công thức */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Discover Recipes</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Showing {recipes.length}{" "}
            {recipes.length === 1 ? "recipe" : "recipes"}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-700"
        >
          <FiPlus size={18} />
          Add Recipe
        </button>
      </div>

      {/* Lưới hiển thị các thẻ công thức */}
      <RecipeList
        recipes={recipes}
        onEdit={openEditForm}
        onDelete={setDeletingRecipe}
      />

      {/* Modal Tạo / Sửa công thức (gắn key để React reset state sạch mỗi lần đổi món sửa) */}
      {formOpen && (
        <RecipeForm
          key={editingRecipe ? editingRecipe.id : "new-recipe"}
          initialData={editingRecipe}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingRecipe(null);
          }}
        />
      )}

      {/* Hộp thoại xác nhận trước khi xóa công thức */}
      <ConfirmDialog
        open={Boolean(deletingRecipe)}
        title="Delete Recipe"
        message={
          deletingRecipe
            ? `Are you sure you want to delete "${deletingRecipe.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Recipe"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingRecipe(null)}
      />
    </section>
  );
}
