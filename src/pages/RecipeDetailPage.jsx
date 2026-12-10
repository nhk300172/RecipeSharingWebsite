/**
 * Trang xem chi tiết một công thức ứng với route "/recipes/:id".
 * - Mọi người đều có thể xem đầy đủ ảnh, nguyên liệu, hướng dẫn và dinh dưỡng.
 * - Nút Yêu thích yêu cầu đăng nhập; nút Sửa và Xóa hiện cho chủ sở hữu HOẶC Admin.
 */
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiClock,
  FiEdit2,
  FiHeart,
  FiShield,
  FiStar,
  FiTrash2,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import { canModifyRecipe, isAdmin, isRecipeOwner } from "../utils/authHelpers";
import LoadingSpinner from "../components/layout/LoadingSpinner";
import ConfirmDialog from "../components/common/ConfirmDialog";
import RecipeForm from "../components/recipes/RecipeForm";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const {
    recipes,
    loading,
    favorites,
    toggleFavorite,
    editRecipe,
    deleteRecipe,
  } = useRecipes();

  // Trạng thái mở modal chỉnh sửa và hộp thoại xác nhận xóa
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading) return <LoadingSpinner message="Loading recipe details..." />;

  // Tìm công thức khớp với :id trên URL
  const recipe = recipes.find((r) => String(r.id) === String(id));

  // Xử lý an toàn nếu đường dẫn chứa id không tồn tại
  if (!recipe) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center">
        <h1 className="text-xl font-bold">Recipe Not Found</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          This recipe may have been removed or the link is invalid.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <FiArrowLeft /> Back to Recipes
        </Link>
      </div>
    );
  }

  const isFavorite = favorites.includes(recipe.id);
  // Tách riêng cờ tác giả (hiện "Your Recipe"), cờ Admin và cờ quyền Sửa/Xóa
  const isOwner = isRecipeOwner(recipe, user);
  const adminMode = isAdmin(user);
  const canModify = canModifyRecipe(recipe, user);

  // Yêu cầu đăng nhập nếu khách bấm nút Favorite, sau đó quay lại đúng trang chi tiết này
  const handleFavoriteClick = () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: location.pathname,
          message: "Please log in to save recipes to your favorites.",
        },
      });
      return;
    }
    toggleFavorite(recipe.id);
  };

  // Lưu thay đổi sau khi chủ sở hữu hoặc Admin chỉnh sửa công thức
  const handleEditSubmit = async (payload) => {
    if (!canModify) return;
    await editRecipe(recipe.id, payload);
    setEditOpen(false);
  };

  // Xóa công thức hiện tại (chủ sở hữu hoặc Admin) và quay về trang chủ
  const handleConfirmDelete = async () => {
    if (!canModify) return;
    await deleteRecipe(recipe.id);
    setConfirmOpen(false);
    navigate("/");
  };

  return (
    <article className="mx-auto max-w-4xl space-y-6">
      {/* Đường dẫn quay lại danh sách trang chủ */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-orange-600"
      >
        <FiArrowLeft /> Back to all recipes
      </Link>

      {/* Khối nội dung chính của công thức */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm">
        {recipe.image && (
          <div className="h-64 w-full overflow-hidden bg-slate-200 sm:h-80 dark:bg-slate-800">
            <img
              src={recipe.image}
              alt={recipe.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-orange-100 px-3 py-0.5 text-xs font-semibold text-orange-800 dark:bg-orange-900/40 dark:text-orange-200">
                  {recipe.category}
                </span>
                {isOwner && (
                  <span className="rounded-full bg-orange-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Your Recipe
                  </span>
                )}
                {/* Hiện nhãn Admin Access khi Admin đang mở món của cộng đồng/người khác */}
                {adminMode && !isOwner && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    <FiShield size={11} /> Admin Access
                  </span>
                )}
                {recipe.dietaryTags?.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--border-color)] px-2.5 py-0.5 text-xs capitalize text-[var(--text-secondary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="mt-2 text-3xl font-bold">{recipe.title}</h1>
              {recipe.description && (
                <p className="mt-2 text-[var(--text-secondary)]">
                  {recipe.description}
                </p>
              )}
            </div>

            {/* Cụm nút thao tác: Favorite luôn hiện; Edit và Delete hiện cho chủ sở hữu hoặc Admin */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleFavoriteClick}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  isFavorite
                    ? "border-red-300 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40"
                    : "border-[var(--border-color)] hover:border-red-400 hover:text-red-500"
                }`}
              >
                <FiHeart className={isFavorite ? "fill-current" : ""} />
                {isFavorite ? "Favorited" : "Favorite"}
              </button>

              {canModify && (
                <>
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-medium hover:border-orange-500 hover:text-orange-600"
                  >
                    <FiEdit2 size={15} /> Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <FiTrash2 size={15} /> Delete
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Thanh thông số nhanh */}
          <div className="mt-5 flex flex-wrap gap-5 border-y border-[var(--border-color)] py-3 text-sm text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <FiClock /> {recipe.cookingTime} minutes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiUsers /> {recipe.servings} servings
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
              <FiStar className="fill-current" /> {recipe.rating || 0} / 5
            </span>
            {recipe.author && (
              <span className="inline-flex items-center gap-1.5">
                <FiUser /> By {recipe.author}
              </span>
            )}
          </div>

          {/* Cột Nguyên liệu và Cột Hướng dẫn + Dinh dưỡng */}
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            <section className="md:col-span-1">
              <h2 className="text-lg font-bold">Ingredients</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {recipe.ingredients?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="md:col-span-2">
              <h2 className="text-lg font-bold">Instructions</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                {recipe.instructions}
              </p>

              {recipe.nutritionalInfo && (
                <div className="mt-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
                  <h3 className="text-sm font-bold">Nutrition (per serving)</h3>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                      <p className="text-lg font-bold text-orange-600">
                        {recipe.nutritionalInfo.calories}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Calories
                      </p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                      <p className="text-lg font-bold">
                        {recipe.nutritionalInfo.protein}g
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Protein
                      </p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                      <p className="text-lg font-bold">
                        {recipe.nutritionalInfo.fat}g
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Fat
                      </p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                      <p className="text-lg font-bold">
                        {recipe.nutritionalInfo.carbs}g
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Carbs
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Modal sửa công thức (chỉ render nếu có quyền sở hữu hoặc quyền Admin) */}
      {canModify && editOpen && (
        <RecipeForm
          key={recipe.id}
          initialData={recipe}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditOpen(false)}
        />
      )}

      {/* Hộp thoại xác nhận xóa */}
      {canModify && (
        <ConfirmDialog
          open={confirmOpen}
          title="Delete Recipe"
          message={`Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`}
          confirmLabel="Delete Recipe"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </article>
  );
}
