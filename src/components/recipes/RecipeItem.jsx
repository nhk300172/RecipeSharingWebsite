/**
 * Thẻ hiển thị tóm tắt một công thức nấu ăn (Recipe Card) trong danh sách lưới.
 * - Nhãn "Yours" chỉ hiện trên món do chính người dùng tạo (isRecipeOwner).
 * - Nút Sửa/Xóa hiện cho chủ sở hữu HOẶC tài khoản Admin (canModifyRecipe).
 * - Khách chưa đăng nhập bấm nút tim sẽ tự chuyển sang /login kèm thông báo nhắc.
 */
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiClock,
  FiEdit2,
  FiHeart,
  FiStar,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";
import { canModifyRecipe, isRecipeOwner } from "../../utils/authHelpers";

// Bảng ánh xạ màu sắc riêng cho nhãn (badge) của từng danh mục món ăn
const CATEGORY_COLORS = {
  Breakfast:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  Lunch:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  Dinner:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200",
  Dessert: "bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-200",
};

export default function RecipeItem({ recipe, onEdit, onDelete }) {
  const { user } = useAuth();
  const { favorites, toggleFavorite } = useRecipes();
  const navigate = useNavigate();
  const location = useLocation();

  // Theo dõi trường hợp đường dẫn ảnh bị hỏng để chuyển sang giao diện placeholder
  const [imageBroken, setImageBroken] = useState(false);

  // Kiểm tra trạng thái yêu thích, quyền tác giả và quyền Sửa/Xóa (chủ sở hữu hoặc Admin)
  const isFavorite = favorites.includes(recipe.id);
  const isOwner = isRecipeOwner(recipe, user);
  const canModify = canModifyRecipe(recipe, user);

  const badgeStyle =
    CATEGORY_COLORS[recipe.category] ||
    "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200";

  // Xử lý bấm nút trái tim: yêu cầu đăng nhập trước khi lưu món yêu thích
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

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Khu vực ảnh bìa món ăn + nhãn danh mục + nút thả tim */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
        <Link to={`/recipes/${recipe.id}`} className="block h-full w-full">
          {recipe.image && !imageBroken ? (
            <img
              src={recipe.image}
              alt={recipe.title}
              onError={() => setImageBroken(true)}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50 text-orange-700 dark:from-slate-800 dark:to-slate-700 dark:text-orange-300">
              <span className="text-3xl font-bold">
                {recipe.title.charAt(0).toUpperCase()}
              </span>
              <span className="mt-1 text-xs font-medium opacity-80">
                {recipe.category}
              </span>
            </div>
          )}
        </Link>

        {/* Nhãn danh mục và nhãn "Yours" (chỉ hiện trên món do chính bạn tạo) */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm ${badgeStyle}`}
          >
            {recipe.category}
          </span>
          {isOwner && (
            <span className="rounded-full bg-orange-600 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              Yours
            </span>
          )}
        </div>

        {/* Nút bấm thả tim / bỏ tim (mời đăng nhập nếu là khách) */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          title={user ? "Toggle favorite" : "Log in to favorite"}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition-transform active:scale-90 dark:bg-slate-900/90 ${
            isFavorite ? "text-red-500" : "text-slate-500 hover:text-red-500"
          }`}
        >
          <FiHeart size={16} className={isFavorite ? "fill-current" : ""} />
        </button>
      </div>

      {/* Phần thân thẻ: Tiêu đề, mô tả ngắn và các chỉ số nhanh */}
      <div className="flex flex-1 flex-col p-4">
        <Link to={`/recipes/${recipe.id}`} className="group">
          <h3 className="line-clamp-1 text-lg font-bold transition-colors group-hover:text-orange-600">
            {recipe.title}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-[var(--text-secondary)]">
          {recipe.description || "A delicious homemade recipe."}
        </p>

        {/* Thời gian nấu, số khẩu phần và điểm đánh giá sao */}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1">
            <FiClock size={14} /> {recipe.cookingTime} min
          </span>
          <span className="inline-flex items-center gap-1">
            <FiUsers size={14} /> {recipe.servings} servings
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-amber-500">
            <FiStar size={14} className="fill-current" /> {recipe.rating || 0}
          </span>
        </div>

        {/* Hàng thao tác chân thẻ: Link xem chi tiết + nút Sửa/Xóa (nếu là chủ sở hữu hoặc Admin) */}
        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-color)] pt-3">
          <Link
            to={`/recipes/${recipe.id}`}
            className="text-sm font-semibold text-orange-600 hover:underline"
          >
            View Recipe
          </Link>

          {canModify && (onEdit || onDelete) ? (
            <div className="flex items-center gap-1.5">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(recipe)}
                  aria-label={`Edit ${recipe.title}`}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-slate-800"
                >
                  <FiEdit2 size={15} />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(recipe)}
                  aria-label={`Delete ${recipe.title}`}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                >
                  <FiTrash2 size={15} />
                </button>
              )}
            </div>
          ) : (
            recipe.author && (
              <span className="text-xs text-[var(--text-secondary)]">
                by {recipe.author}
              </span>
            )
          )}
        </div>
      </div>
    </article>
  );
}
