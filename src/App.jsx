/**
 * Component gốc của ứng dụng (Root Component).
 * Bọc toàn bộ ứng dụng trong 3 Context Provider (Theme, Auth, Recipe) và BrowserRouter,
 * đồng thời khai báo bản đồ định tuyến (Routes) cho tất cả các trang.
 */
import { BrowserRouter, Route, Routes } from "react-router-dom";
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

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors">
      <Navbar />

      {/* w-full flex-1 giúp nội dung chiếm hết phần trống còn lại và đẩy Footer sát đáy màn hình */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Chỉ hiển thị banner cảnh báo vàng khi ứng dụng đang dùng dữ liệu dự phòng từ localStorage */}
        {apiNotice && (
          <div className="mb-4 rounded-lg bg-amber-100 px-4 py-2 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            {apiNotice}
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
