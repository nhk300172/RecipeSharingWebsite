/**
 * Trang chủ ứng với route "/".
 * - Guest: chỉ xem (Read-only), bấm "+ Add Recipe" sẽ chuyển sang /login.
 * - User thường: tạo món mới và chỉ sửa/xóa công thức của chính mình.
 * - Admin: tạo món mới và có toàn quyền sửa/xóa mọi công thức trên hệ thống.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLock, FiPlus, FiShield } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import { canModifyRecipe, isAdmin } from "../utils/authHelpers";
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

  const adminMode = isAdmin(user);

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

  // Mở modal Chỉnh sửa — cho phép chủ sở hữu hoặc Admin
  const openEditForm = (recipe) => {
    if (!canModifyRecipe(recipe, user)) return;
    setEditingRecipe(recipe);
    setFormOpen(true);
  };

  // Mở hộp thoại Xóa — cho phép chủ sở hữu hoặc Admin
  const openDeleteDialog = (recipe) => {
    if (!canModifyRecipe(recipe, user)) return;
    setDeletingRecipe(recipe);
  };

  // Xử lý lưu dữ liệu từ RecipeForm (kiểm tra quyền lại một lần nữa để bảo vệ 2 lớp)
  const handleFormSubmit = async (payload) => {
    if (!user) return;

    if (editingRecipe) {
      if (!canModifyRecipe(editingRecipe, user)) return;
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

  // Thực thi xóa công thức sau khi xác nhận và kiểm tra quyền (chủ sở hữu hoặc Admin)
  const handleConfirmDelete = async () => {
    if (!deletingRecipe || !canModifyRecipe(deletingRecipe, user)) return;
    await deleteRecipe(deletingRecipe.id);
    setDeletingRecipe(null);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <section className="space-y-6">
      {/* Banner chào mừng kèm ảnh đại diện tròn (hiển thị trạng thái Admin Mode nếu là Admin) */}
      {user && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
            adminMode
              ? "border-purple-200 bg-purple-50 dark:border-purple-900/50 dark:bg-purple-950/30"
              : "border-orange-200 bg-orange-50 dark:border-orange-900/50 dark:bg-orange-950/30"
          }`}
        >
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className={`h-14 w-14 rounded-full border-2 object-cover ${
                  adminMode ? "border-purple-500" : "border-orange-500"
                }`}
              />
            ) : (
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white ${
                  adminMode ? "bg-purple-600" : "bg-orange-600"
                }`}
              >
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">
                  Welcome back, {user.username}!
                </h2>
                {adminMode && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    <FiShield size={12} /> Admin Mode
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                {adminMode
                  ? "You have full moderation privileges to edit or delete any recipe."
                  : "Ready to cook, rate, or share a new recipe today?"}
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

      {/* Lưới hiển thị các thẻ công thức */}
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
