/**
 * Component gốc của ứng dụng (Root Component).
 * Bọc toàn bộ ứng dụng trong 3 Context Provider (Theme, Auth, Recipe) và BrowserRouter,
 * đồng thời khai báo bản đồ định tuyến (Routes) cho tất cả các trang.
 */
import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { FiInfo, FiX } from "react-icons/fi";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { RecipeProvider, useRecipes } from "./context/RecipeContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import HomePage from "./pages/HomePage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MealPlannerPage from "./pages/MealPlannerPage";

/**
 * Khung giao diện chung cho mọi trang: gồm thanh Navbar ở trên,
 * banner thông báo fallback (nếu Mock API không chạy) và vùng nội dung chính <main>.
 */
function AppShell() {
  const { apiNotice } = useRecipes();
  // Cho phép người dùng bấm nút X để ẩn gọn thanh thông báo chế độ Demo/Offline
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors">
      <Navbar />

      {/* Thẻ <main> ngữ nghĩa chứa nội dung trang hiện hành */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Banner thông báo nhẹ khi ứng dụng dùng dữ liệu dự phòng từ localStorage (có nút đóng) */}
        {apiNotice && !isBannerDismissed && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <div className="flex items-center gap-2.5">
              <FiInfo className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{apiNotice}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsBannerDismissed(true)}
              aria-label="Dismiss notice"
              className="rounded-lg p-1 text-amber-700 transition-colors hover:bg-amber-200/60 hover:text-amber-950 dark:text-amber-300 dark:hover:bg-amber-900/60 dark:hover:text-amber-100"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Định nghĩa các đường dẫn SPA bằng react-router-dom */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/recipes/:id" element={<RecipeDetailPage />} />
          <Route path="/meal-planner" element={<MealPlannerPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    // Bọc Context theo thứ tự: Giao diện -> Tài khoản -> Dữ liệu công thức -> Điều hướng
    <ThemeProvider>
      <AuthProvider>
        <RecipeProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </RecipeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
