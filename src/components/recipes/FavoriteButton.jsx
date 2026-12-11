/**
 * Nút thả tim Yêu thích dùng chung (FavoriteButton) có hiệu ứng hoạt ảnh nhẹ khi nhấn.
 * - Hỗ trợ 2 kiểu hiển thị: "icon" (nút tròn gắn trên thẻ ảnh) và "button" (nút chữ đầy đủ ở trang chi tiết).
 * - Nếu khách chưa đăng nhập bấm vào sẽ tự chuyển sang /login kèm thông báo nhắc.
 */
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHeart } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";

export default function FavoriteButton({
  recipeId,
  variant = "icon",
  className = "",
}) {
  const { user } = useAuth();
  const { favorites, toggleFavorite } = useRecipes();
  const navigate = useNavigate();
  const location = useLocation();

  // State tạm để kích hoạt hiệu ứng phóng to nhẹ (pop animation) trong 250ms mỗi khi bấm tim
  const [animating, setAnimating] = useState(false);

  const isFavorite = favorites.includes(recipeId);

  // Xử lý sự kiện bấm tim: kiểm tra đăng nhập -> bật/tắt yêu thích -> chạy hiệu ứng
  const handleClick = (e) => {
    e.stopPropagation(); // Ngăn sự kiện click lan ra thẻ Link cha nếu có

    if (!user) {
      navigate("/login", {
        state: {
          from: location.pathname,
          message: "Please log in to save recipes to your favorites.",
        },
      });
      return;
    }

    toggleFavorite(recipeId);
    setAnimating(true);
    setTimeout(() => setAnimating(false), 250);
  };

  // Kiểu nút có nhãn chữ (dùng ở trang chi tiết RecipeDetailPage)
  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isFavorite}
        title={user ? "Toggle favorite" : "Log in to favorite"}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
          isFavorite
            ? "border-red-300 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40"
            : "border-[var(--border-color)] hover:border-red-400 hover:text-red-500"
        } ${className}`}
      >
        <FiHeart
          size={16}
          className={`transition-transform duration-200 ${
            isFavorite ? "fill-current" : ""
          } ${animating ? "scale-125" : "scale-100"}`}
        />
        <span>{isFavorite ? "Favorited" : "Favorite"}</span>
      </button>
    );
  }

  // Kiểu nút icon tròn gọn gàng (dùng ở góc trên phải của thẻ RecipeItem)
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isFavorite}
      title={user ? "Toggle favorite" : "Log in to favorite"}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition-transform active:scale-90 dark:bg-slate-900/90 ${
        isFavorite ? "text-red-500" : "text-slate-500 hover:text-red-500"
      } ${className}`}
    >
      <FiHeart
        size={16}
        className={`transition-transform duration-200 ${
          isFavorite ? "fill-current" : ""
        } ${animating ? "scale-125" : "scale-100"}`}
      />
    </button>
  );
}
