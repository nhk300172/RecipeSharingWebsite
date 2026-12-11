/**
 * Component đánh giá 5 sao tương tác (RatingStars).
 * - Hiển thị điểm trung bình hiện tại và tổng số lượt đánh giá.
 * - Khi rê chuột vào các ngôi sao sẽ sáng xem trước mức điểm chuẩn bị chấm.
 * - Yêu cầu đăng nhập khi bấm chấm sao (nếu là khách sẽ chuyển sang /login kèm lời nhắc).
 */
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiStar } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useRecipes } from "../../context/RecipeContext";

// Danh sách cố định 5 mức sao từ 1 đến 5
const STARS = [1, 2, 3, 4, 5];

export default function RatingStars({
  recipeId,
  rating = 0,
  ratingsCount = 0,
}) {
  const { user } = useAuth();
  const { rateRecipe } = useRecipes();
  const navigate = useNavigate();
  const location = useLocation();

  // Lưu số sao con trỏ chuột đang rê lên để tạo hiệu ứng sáng xem trước
  const [hoveredStar, setHoveredStar] = useState(0);
  // Lưu mức sao người dùng vừa chấm trong phiên xem hiện tại để hiện thông báo cảm ơn
  const [userRated, setUserRated] = useState(0);
  // Cờ khóa tạm khi đang gửi điểm lên Mock API tránh bấm nhiều lần liên tiếp
  const [submitting, setSubmitting] = useState(false);

  // Xác định số sao đang được tô vàng (ưu tiên mức hover -> mức vừa chấm -> điểm trung bình làm tròn)
  const displayValue = hoveredStar || userRated || Math.round(rating);

  // Xử lý khi người dùng bấm chọn một mức sao
  const handleRate = async (starValue) => {
    if (!user) {
      navigate("/login", {
        state: {
          from: location.pathname,
          message: "Please log in to rate this recipe.",
        },
      });
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    try {
      await rateRecipe(recipeId, starValue);
      setUserRated(starValue);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
      {/* Khu vực thông tin điểm trung bình và tổng số lượt đánh giá */}
      <div>
        <h3 className="text-sm font-bold">Rate This Recipe</h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Average:{" "}
          <span className="font-semibold text-amber-500">
            {Number(rating || 0).toFixed(1)} / 5
          </span>{" "}
          ({ratingsCount || 0} {ratingsCount === 1 ? "rating" : "ratings"})
        </p>
      </div>

      {/* Hàng 5 nút ngôi sao tương tác + phản hồi sau khi chấm */}
      <div className="flex flex-col items-start gap-1 sm:items-end">
        <div
          className="flex items-center gap-1"
          onMouseLeave={() => setHoveredStar(0)}
          role="group"
          aria-label="Rate recipe from 1 to 5 stars"
        >
          {STARS.map((star) => {
            const filled = star <= displayValue;
            return (
              <button
                key={star}
                type="button"
                disabled={submitting}
                onMouseEnter={() => setHoveredStar(star)}
                onClick={() => handleRate(star)}
                aria-label={`Rate ${star} out of 5 stars`}
                title={user ? `Rate ${star} stars` : "Log in to rate"}
                className="rounded p-1 transition-transform hover:scale-110 disabled:opacity-60"
              >
                <FiStar
                  size={22}
                  className={
                    filled
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-400 dark:text-slate-500"
                  }
                />
              </button>
            );
          })}
        </div>

        {/* Thông báo phản hồi nhỏ bên dưới hàng sao */}
        {userRated > 0 ? (
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Thanks! You rated this {userRated}/5.
          </span>
        ) : (
          <span className="text-[11px] text-[var(--text-secondary)]">
            {user
              ? "Click a star to submit your rating"
              : "Log in to rate this dish"}
          </span>
        )}
      </div>
    </div>
  );
}
