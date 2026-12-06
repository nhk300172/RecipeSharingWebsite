import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { RecipeProvider, useRecipes } from "./context/RecipeContext";

function StarterShell() {
  const { theme, toggleTheme } = useTheme();
  const { recipes, loading, apiNotice } = useRecipes();

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3">
        <nav className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" className="text-xl font-bold text-orange-600">
            RecipeShare
          </Link>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link to="/">Recipes</Link>
            <Link to="/meal-planner">Meal Planner</Link>
            <Link to="/profile">Profile</Link>
            <Link to="/login">Login</Link>
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-[var(--border-color)] px-3 py-1"
            >
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl p-4">
        {apiNotice && (
          <div className="mb-4 rounded-lg bg-amber-100 px-4 py-2 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            {apiNotice}
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              loading ? (
                <p>Loading recipes...</p>
              ) : (
                <section>
                  <h1 className="mb-4 text-2xl font-bold">
                    Loaded {recipes.length} Recipes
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
                        <h2 className="mt-1 text-lg font-semibold">
                          {r.title}
                        </h2>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {r.cookingTime} mins • {r.servings} servings • ★{" "}
                          {r.rating}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              )
            }
          />
          <Route
            path="/recipes/:id"
            element={<div>Recipe Detail Page (Week 2)</div>}
          />
          <Route
            path="/meal-planner"
            element={<div>Meal Planner Page (Week 3)</div>}
          />
          <Route path="/profile" element={<div>Profile Page (Week 2)</div>} />
          <Route path="/login" element={<div>Login Page (Week 2)</div>} />
          <Route path="/register" element={<div>Register Page (Week 2)</div>} />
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
            <StarterShell />
          </BrowserRouter>
        </RecipeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
