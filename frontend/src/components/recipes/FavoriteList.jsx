/**
 * Khối hiển thị danh sách công thức yêu thích (FavoriteList) đặt trong Sidebar.
 * - Khi chưa đăng nhập: hiển thị lời mời đăng nhập ngắn gọn.
 * - Khi đã đăng nhập: liệt kê nhanh các món đã thả tim kèm nút gỡ tim và nút lọc trên lưới chính.
 */
import { Link } from "react-router-dom";
import { FiHeart, FiX } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";

export default function FavoriteList({
  onlyFavorites = false,
  onToggleOnlyFavorites,
}) {
  const { user } = useAuth();
  const { recipes, favorites, toggleFavorite } = useRecipes();

  // Lấy chi tiết các công thức đang nằm trong danh sách yêu thích của tài khoản hiện tại
  const favoriteRecipes = recipes.filter((r) => favorites.includes(r.id));

  return (
    <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
      {/* Tiêu đề khối + số lượng món đã thả tim */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <FiHeart className="fill-red-500 text-red-500" size={16} />
          <span>My Favorites ({favoriteRecipes.length})</span>
        </h2>

        {/* Nút bật/tắt lọc nhanh chỉ hiện món yêu thích trên lưới công thức chính */}
        {user && favoriteRecipes.length > 0 && onToggleOnlyFavorites && (
          <button
            type="button"
            onClick={onToggleOnlyFavorites}
            className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-colors ${
              onlyFavorites
                ? "bg-red-600 text-white"
                : "text-orange-600 hover:bg-orange-50 dark:hover:bg-slate-800"
            }`}
          >
            {onlyFavorites ? "Show All" : "Filter Grid"}
          </button>
        )}
      </div>

      {/* Trạng thái 1: Người dùng chưa đăng nhập */}
      {!user ? (
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          <Link
            to="/login"
            className="font-semibold text-orange-600 hover:underline"
          >
            Log in
          </Link>{" "}
          to bookmark your favorite recipes for quick access.
        </p>
      ) : favoriteRecipes.length === 0 ? (
        /* Trạng thái 2: Đã đăng nhập nhưng chưa thả tim món nào */
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          No favorites yet. Click the heart icon on any recipe to save it here.
        </p>
      ) : (
        /* Trạng thái 3: Hiển thị danh sách rút gọn tối đa cuộn dọc gọn gàng */
        <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {favoriteRecipes.map((recipe) => (
            <li
              key={recipe.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-2"
            >
              <Link
                to={`/recipes/${recipe.id}`}
                className="flex min-w-0 flex-1 items-center gap-2.5 group"
              >
                {/* Ảnh thu nhỏ (hoặc ký tự đầu nếu thiếu ảnh) */}
                {recipe.image ? (
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="h-9 w-9 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-xs font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                    {recipe.title.charAt(0).toUpperCase()}
                  </span>
                )}

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold group-hover:text-orange-600">
                    {recipe.title}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {recipe.category} · {recipe.cookingTime}m
                  </p>
                </div>
              </Link>

              {/* Nút X gỡ nhanh khỏi danh sách yêu thích */}
              <button
                type="button"
                onClick={() => toggleFavorite(recipe.id)}
                aria-label={`Remove ${recipe.title} from favorites`}
                className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
              >
                <FiX size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
