/**
 * Trang Lập thực đơn tuần ứng với route "/meal-planner".
 * - Yêu cầu đăng nhập để lưu lịch thực đơn gắn liền với từng tài khoản người dùng.
 * - Hiển thị vòng xoay chờ khi dữ liệu công thức đang được tải từ Mock API.
 */
import { Link } from "react-router-dom";
import { FiCalendar } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import LoadingSpinner from "../components/layout/LoadingSpinner";
import MealPlanner from "../components/meal-planner/MealPlanner";

export default function MealPlannerPage() {
  const { user } = useAuth();
  const { loading } = useRecipes();

  // Mời đăng nhập nếu là khách vãng lai (để quay lại đúng /meal-planner sau khi đăng nhập)
  if (!user) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/40">
          <FiCalendar size={26} />
        </div>
        <h1 className="mt-4 text-xl font-bold">
          Sign in to plan your weekly meals
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Drag and drop recipes across 7 days and track your weekly calories,
          protein, fat, and carbs.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login"
            state={{
              from: "/meal-planner",
              message: "Please log in to build and save your weekly meal plan.",
            }}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
          >
            Log In
          </Link>
          <Link
            to="/register"
            state={{ from: "/meal-planner" }}
            className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-semibold hover:border-orange-500"
          >
            Register
          </Link>
        </div>
      </section>
    );
  }

  if (loading) return <LoadingSpinner message="Loading meal planner..." />;

  return <MealPlanner />;
}
