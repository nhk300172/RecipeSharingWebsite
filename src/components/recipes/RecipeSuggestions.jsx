/**
 * Khối băng chuyền gợi ý công thức cá nhân hóa ("Suggested for You" Carousel).
 * Hiển thị 3–5 món dựa trên danh mục yêu thích, lịch sử tìm kiếm, sở thích ăn uống
 * và độ thịnh hành (rating + số bình luận), hỗ trợ cuộn ngang mượt bằng nút mũi tên.
 */
import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiMessageSquare,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";
import { getSuggestedRecipes } from "../../utils/mealPlanHelpers";
import FavoriteButton from "./FavoriteButton";

export default function RecipeSuggestions() {
  const { user } = useAuth();
  const { recipes, favorites, recentSearches } = useRecipes();

  // Tham chiếu tới vùng danh sách cuộn ngang để điều khiển bằng nút mũi tên Trái / Phải
  const trackRef = useRef(null);

  // Tính toán danh sách 5 món gợi ý hàng đầu (dùng useMemo tránh tính lại không cần thiết)
  const suggestions = useMemo(
    () =>
      getSuggestedRecipes(recipes, {
        favorites,
        recentSearches,
        dietaryPreferences: user?.dietaryPreferences || [],
        limit: 5,
      }),
    [recipes, favorites, recentSearches, user?.dietaryPreferences],
  );

  // Ẩn toàn bộ khối nếu hệ thống chưa có công thức nào
  if (suggestions.length === 0) return null;

  // Hàm cuộn ngang băng chuyền sang trái hoặc sang phải mỗi lần 300px
  const scrollCarousel = (direction) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-label="Suggested recipes for you"
      className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm"
    >
      {/* Thanh tiêu đề khối gợi ý và 2 nút mũi tên điều hướng băng chuyền */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FiTrendingUp className="text-orange-600" size={19} />
            <span>Suggested for You</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Personalized picks based on your favorites, recent searches, and
            top-rated dishes
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollCarousel("left")}
            aria-label="Scroll suggestions left"
            className="rounded-lg border border-[var(--border-color)] p-1.5 transition-colors hover:border-orange-500 hover:text-orange-600"
          >
            <FiChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollCarousel("right")}
            aria-label="Scroll suggestions right"
            className="rounded-lg border border-[var(--border-color)] p-1.5 transition-colors hover:border-orange-500 hover:text-orange-600"
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Dải thẻ gợi ý cuộn ngang mượt (scroll-snap) */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {suggestions.map(({ recipe, reason }) => (
          <article
            key={recipe.id}
            className="flex w-64 shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            {/* Ảnh thu nhỏ + nhãn lý do gợi ý + nút thả tim nhanh */}
            <div className="relative h-32 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
              <Link
                to={`/recipes/${recipe.id}`}
                className="block h-full w-full"
              >
                {recipe.image ? (
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-orange-100 text-2xl font-bold text-orange-700 dark:bg-slate-700 dark:text-orange-300">
                    {recipe.title.charAt(0).toUpperCase()}
                  </div>
                )}
              </Link>

              {/* Nhãn cho biết vì sao công thức này được gợi ý */}
              <span className="absolute left-2.5 top-2.5 max-w-[72%] truncate rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                {reason}
              </span>

              <FavoriteButton
                recipeId={recipe.id}
                variant="icon"
                className="absolute right-2.5 top-2.5"
              />
            </div>

            {/* Thông tin rút gọn của món gợi ý */}
            <div className="flex flex-1 flex-col justify-between p-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-600">
                  {recipe.category}
                </p>
                <Link to={`/recipes/${recipe.id}`} className="group">
                  <h3 className="mt-0.5 line-clamp-1 text-sm font-bold group-hover:text-orange-600">
                    {recipe.title}
                  </h3>
                </Link>
              </div>

              {/* Thời gian nấu, số sao và số bình luận */}
              <div className="mt-2.5 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <FiClock size={12} /> {recipe.cookingTime}m
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-amber-500">
                  <FiStar size={12} className="fill-current" />{" "}
                  {recipe.rating || 0}
                </span>
                <span className="inline-flex items-center gap-1">
                  <FiMessageSquare size={12} /> {recipe.comments?.length || 0}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
