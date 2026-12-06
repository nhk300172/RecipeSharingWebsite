import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { RecipeProvider, useRecipes } from "./context/RecipeContext";
import Navbar from "./components/layout/Navbar";
import LoadingSpinner from "./components/layout/LoadingSpinner";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function TempHomeView() {
  const { user } = useAuth();
  const { recipes, loading } = useRecipes();

  if (loading) return <LoadingSpinner />;

  return (
    <section className="space-y-6">
      {user && (
        <div className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900/50 dark:bg-orange-950/30">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="h-14 w-14 rounded-full border-2 border-orange-500 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-600 text-xl font-bold text-white">
              {user.username.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold">
              Welcome back, {user.username}!
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Ready to cook or share a new recipe today?
            </p>
          </div>
        </div>
      )}

      <div>
        <h1 className="mb-4 text-2xl font-bold">
          All Recipes ({recipes.length})
        </h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => (
            <article
              key={r.id}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm"
            >
              <span className="text-xs font-semibold uppercase text-orange-600">
                {r.category}
              </span>
              <h2 className="mt-1 text-lg font-semibold">{r.title}</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {r.cookingTime} mins • {r.servings} servings • ★ {r.rating}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppShell() {
  const { apiNotice } = useRecipes();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl p-4">
        {apiNotice && (
          <div className="mb-4 rounded-lg bg-amber-100 px-4 py-2 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            {apiNotice}
          </div>
        )}

        <Routes>
          <Route path="/" element={<TempHomeView />} />
          <Route
            path="/recipes/:id"
            element={<div>Recipe Detail Page (Phần 2.2)</div>}
          />
          <Route
            path="/meal-planner"
            element={<div>Meal Planner Page (Tuần 3)</div>}
          />
          <Route path="/profile" element={<div>Profile Page (Phần 2.2)</div>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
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
