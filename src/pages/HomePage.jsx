/**
 * Trang chủ ứng với route "/".
 * - Khi chưa đăng nhập: người dùng xem toàn bộ công thức ở chế độ chỉ đọc (Read-only),
 *   bấm "+ Add Recipe" sẽ được chuyển sang trang /login kèm thông báo nhắc.
 * - Khi đã đăng nhập: được tạo món mới và chỉ sửa/xóa các công thức do chính mình đăng.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLock, FiPlus } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import { isRecipeOwner } from "../utils/authHelpers";
import LoadingSpinner from "../components/layout/LoadingSpinner";
import ConfirmDialog from "../components/common/ConfirmDialog";
import RecipeForm from "../components/recipes/RecipeForm";
import RecipeList from "../components/recipes/RecipeList";

export default function HomePage() {
  const { user } = useAuth();
  const { recipes, loading, addRecipe, editRecipe, deleteRecipe } =
    useRecipes();
  const navigate = useNavigate();

  // Trạng thái đóng/mở modal RecipeForm
  const [formOpen, setFormOpen] = useState(false);
  // Lưu công thức đang được chọn để sửa (nếu = null nghĩa là đang tạo món mới)
  const [editingRecipe, setEditingRecipe] = useState(null);
  // Lưu công thức đang chờ xác nhận xóa trong ConfirmDialog
  const [deletingRecipe, setDeletingRecipe] = useState(null);

  // Mở modal Tạo công thức mới (yêu cầu đăng nhập trước)
  const openCreateForm = () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: "/",
          message: "Please log in to create and share your own recipe.",
        },
      });
      return;
    }
    setEditingRecipe(null);
    setFormOpen(true);
  };

  // Mở modal Chỉnh sửa — chỉ cho phép nếu đúng là chủ sở hữu món ăn
  const openEditForm = (recipe) => {
    if (!isRecipeOwner(recipe, user)) return;
    setEditingRecipe(recipe);
    setFormOpen(true);
  };

  // Mở hộp thoại Xóa — chỉ cho phép nếu đúng là chủ sở hữu món ăn
  const openDeleteDialog = (recipe) => {
    if (!isRecipeOwner(recipe, user)) return;
    setDeletingRecipe(recipe);
  };

  // Xử lý lưu dữ liệu từ RecipeForm (chặn thao tác nếu phiên đăng nhập không hợp lệ)
  const handleFormSubmit = async (payload) => {
    if (!user) return;

    if (editingRecipe) {
      if (!isRecipeOwner(editingRecipe, user)) return;
      await editRecipe(editingRecipe.id, payload);
    } else {
      // Gắn chặt thông tin tác giả (username + email) làm căn cứ phân quyền sở hữu
      await addRecipe({
        ...payload,
        author: user.username,
        authorEmail: user.email,
      });
    }
    setFormOpen(false);
    setEditingRecipe(null);
  };

  // Thực thi xóa công thức sau khi xác nhận và kiểm tra lại quyền sở hữu
  const handleConfirmDelete = async () => {
    if (!deletingRecipe || !isRecipeOwner(deletingRecipe, user)) return;
    await deleteRecipe(deletingRecipe.id);
    setDeletingRecipe(null);
  };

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

      {/* Thanh tiêu đề danh sách và nút thêm công thức */}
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
          title={user ? "Create a new recipe" : "Log in to create a recipe"}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-700"
        >
          {user ? <FiPlus size={18} /> : <FiLock size={15} />}
          Add Recipe
        </button>
      </div>

      {/* Lưới hiển thị các thẻ công thức (RecipeItem tự ẩn nút Sửa/Xóa với món không phải của bạn) */}
      <RecipeList
        recipes={recipes}
        onEdit={openEditForm}
        onDelete={openDeleteDialog}
      />

      {/* Modal Tạo / Sửa công thức */}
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
