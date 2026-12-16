/**
 * Trang xem chi tiết một công thức ứng với route "/recipes/:id".
 * Tích hợp đầy đủ: ảnh bìa, nút Favorite có hiệu ứng, nút Sửa/Xóa (chủ sở hữu hoặc Admin),
 * danh sách nguyên liệu, hướng dẫn, bảng dinh dưỡng trực quan (NutritionInfo),
 * chấm điểm 5 sao (RatingStars), chia sẻ MXH (ShareButtons) và bình luận (CommentForm/List).
 */
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiClock,
  FiEdit2,
  FiMessageSquare,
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
import FavoriteButton from "../components/recipes/FavoriteButton";
import RatingStars from "../components/recipes/RatingStars";
import ShareButtons from "../components/recipes/ShareButtons";
import NutritionInfo from "../components/recipes/NutritionInfo";
import CommentForm from "../components/comments/CommentForm";
import CommentList from "../components/comments/CommentList";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { recipes, loading, editRecipe, deleteRecipe } = useRecipes();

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

  // Tách riêng cờ tác giả (hiện "Your Recipe"), cờ Admin và cờ quyền Sửa/Xóa
  const isOwner = isRecipeOwner(recipe, user);
  const adminMode = isAdmin(user);
  const canModify = canModifyRecipe(recipe, user);
  const comments = recipe.comments || [];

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

        <div className="space-y-6 p-6">
          {/* Phần đầu: nhãn danh mục, thẻ chế độ ăn, tiêu đề và cụm nút thao tác */}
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

            {/* Cụm nút thao tác: Favorite dùng lại FavoriteButton; Edit/Delete cho chủ sở hữu hoặc Admin */}
            <div className="flex flex-wrap items-center gap-2">
              <FavoriteButton recipeId={recipe.id} variant="button" />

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
          <div className="flex flex-wrap gap-5 border-y border-[var(--border-color)] py-3 text-sm text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <FiClock /> {recipe.cookingTime} minutes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiUsers /> {recipe.servings} servings
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
              <FiStar className="fill-current" /> {recipe.rating || 0} / 5
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiMessageSquare /> {comments.length}{" "}
              {comments.length === 1 ? "comment" : "comments"}
            </span>
            {recipe.author && (
              <span className="inline-flex items-center gap-1.5">
                <FiUser /> By {recipe.author}
              </span>
            )}
          </div>

          {/* Cột Nguyên liệu và Cột Hướng dẫn chế biến */}
          <div className="grid gap-8 md:grid-cols-3">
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

            <section className="space-y-6 md:col-span-2">
              <div>
                <h2 className="text-lg font-bold">Instructions</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                  {recipe.instructions}
                </p>
              </div>

              {/* Biểu đồ thanh dinh dưỡng có nút đổi Per Serving / Total và huy hiệu chế độ ăn */}
              <NutritionInfo
                nutritionalInfo={recipe.nutritionalInfo}
                servings={recipe.servings}
                dietaryTags={recipe.dietaryTags}
              />
            </section>
          </div>

          {/* Khu vực tương tác: Đánh giá 5 sao và Chia sẻ mạng xã hội */}
          <div className="grid gap-4 border-t border-[var(--border-color)] pt-6 md:grid-cols-2">
            <RatingStars
              recipeId={recipe.id}
              rating={recipe.rating}
              ratingsCount={recipe.ratingsCount}
              userRating={recipe.userRating}
            />
            <ShareButtons recipeId={recipe.id} recipeTitle={recipe.title} />
          </div>
        </div>
      </div>

      {/* Khu vực Bình luận cộng đồng (CommentForm + CommentList) */}
      <section className="space-y-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <FiMessageSquare className="text-orange-600" />
          <span>Comments ({comments.length})</span>
        </h2>

        <CommentForm recipeId={recipe.id} />
        <CommentList recipeId={recipe.id} comments={comments} />
      </section>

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
