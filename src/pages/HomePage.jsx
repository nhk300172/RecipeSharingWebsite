/**
 * Trang chủ ứng với route "/".
 * - Bố cục Responsive 2 cột trên Desktop: thanh bên (<aside>) chứa điều hướng nhanh,
 *   FilterBar và FavoriteList; cột chính chứa SearchInput, SortDropdown và lưới công thức.
 * - Trên Mobile/Tablet: thanh bộ lọc được thu gọn và bấm nút "Filters" để mở ra.
 * - Duy trì đầy đủ phân quyền Guest / User / Admin cho các thao tác CRUD.
 */
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiCalendar,
  FiFilter,
  FiLock,
  FiPlus,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import { canModifyRecipe, isAdmin } from "../utils/authHelpers";
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  filterAndSortRecipes,
} from "../utils/recipeFilters";
import LoadingSpinner from "../components/layout/LoadingSpinner";
import ConfirmDialog from "../components/common/ConfirmDialog";
import RecipeForm from "../components/recipes/RecipeForm";
import RecipeList from "../components/recipes/RecipeList";
import FavoriteList from "../components/recipes/FavoriteList";
import SearchInput from "../components/filters/SearchInput";
import SortDropdown from "../components/filters/SortDropdown";
import FilterBar from "../components/filters/FilterBar";
import RecipeSuggestions from "../components/recipes/RecipeSuggestions";

export default function HomePage() {
  const { user } = useAuth();
  const {
    recipes,
    loading,
    favorites,
    addRecipe,
    editRecipe,
    deleteRecipe,
    recordSearch,
  } = useRecipes();
  const navigate = useNavigate();

  // State quản lý từ khóa tìm kiếm, bộ lọc đa tiêu chí và kiểu sắp xếp
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState("newest");
  // Trạng thái bật/tắt khung Sidebar bộ lọc trên màn hình nhỏ (Mobile/Tablet)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // State quản lý modal Tạo/Sửa và hộp thoại Xác nhận xóa
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [deletingRecipe, setDeletingRecipe] = useState(null);

  const adminMode = isAdmin(user);
  const activeFilterCount = countActiveFilters(filters);

  // Tính toán danh sách công thức sau khi Tìm kiếm + Lọc + Sắp xếp (dùng useMemo tối ưu hiệu năng)
  const visibleRecipes = useMemo(
    () =>
      filterAndSortRecipes(recipes, {
        searchQuery,
        filters,
        sortBy,
        favorites,
      }),
    [recipes, searchQuery, filters, sortBy, favorites],
  );

  // Đặt lại toàn bộ bộ lọc và ô tìm kiếm về trạng thái ban đầu
  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchQuery("");
  };

  // Mở modal Tạo công thức mới (yêu cầu đăng nhập trước)
  const openCreateForm = () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: "/",
          message: "Please log in to create and share your own recipe.",
        },
      });
      return;
    }
    setEditingRecipe(null);
    setFormOpen(true);
  };

  // Mở modal Chỉnh sửa — cho phép chủ sở hữu hoặc Admin
  const openEditForm = (recipe) => {
    if (!canModifyRecipe(recipe, user)) return;
    setEditingRecipe(recipe);
    setFormOpen(true);
  };

  // Mở hộp thoại Xóa — cho phép chủ sở hữu hoặc Admin
  const openDeleteDialog = (recipe) => {
    if (!canModifyRecipe(recipe, user)) return;
    setDeletingRecipe(recipe);
  };

  // Xử lý lưu dữ liệu từ RecipeForm
  const handleFormSubmit = async (payload) => {
    if (!user) return;

    if (editingRecipe) {
      if (!canModifyRecipe(editingRecipe, user)) return;
      await editRecipe(editingRecipe.id, payload);
    } else {
      await addRecipe({
        ...payload,
        author: user.username,
        authorEmail: user.email,
      });
    }
    setFormOpen(false);
    setEditingRecipe(null);
  };

  // Thực thi xóa công thức sau khi xác nhận
  const handleConfirmDelete = async () => {
    if (!deletingRecipe || !canModifyRecipe(deletingRecipe, user)) return;
    await deleteRecipe(deletingRecipe.id);
    setDeletingRecipe(null);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <section className="space-y-6">
      {/* Banner chào mừng kèm ảnh đại diện tròn khi người dùng đã đăng nhập */}
      {user && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
            adminMode
              ? "border-purple-200 bg-purple-50 dark:border-purple-900/50 dark:bg-purple-950/30"
              : "border-orange-200 bg-orange-50 dark:border-orange-900/50 dark:bg-orange-950/30"
          }`}
        >
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className={`h-14 w-14 rounded-full border-2 object-cover ${
                  adminMode ? "border-purple-500" : "border-orange-500"
                }`}
              />
            ) : (
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white ${
                  adminMode ? "bg-purple-600" : "bg-orange-600"
                }`}
              >
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">
                  Welcome back, {user.username}!
                </h2>
                {adminMode && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    <FiShield size={12} /> Admin Mode
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                {adminMode
                  ? "You have full moderation privileges to edit or delete any recipe."
                  : "Ready to cook, rate, or share a new recipe today?"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Băng chuyền gợi ý 3–5 công thức cá nhân hóa ("Suggested for You") */}
      <RecipeSuggestions />

      {/* Bố cục chính 2 cột Responsive: Sidebar (<aside>) bên trái trên Desktop + Khu vực danh sách bên phải */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cột Sidebar (3/12 trên màn hình lớn lg trở lên; ẩn/hiện theo nút Filters trên Mobile) */}
        <aside
          className={`space-y-4 lg:col-span-3 lg:block ${
            mobileFiltersOpen ? "block" : "hidden"
          }`}
          aria-label="Sidebar navigation, filters, and favorites"
        >
          {/* Khối lối tắt điều hướng nhanh trong Sidebar */}
          <nav className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Quick Access
            </h2>
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <Link
                to="/meal-planner"
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-slate-800"
              >
                <FiCalendar size={15} />
                <span>Weekly Meal Planner</span>
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-slate-800"
              >
                <FiUser size={15} />
                <span>My Profile & Recipes</span>
              </Link>
            </div>
          </nav>

          {/* Bộ lọc đa tiêu chí (Category, Time, Servings, Dietary, Favorites) */}
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onReset={handleResetFilters}
            showFavoritesToggle={Boolean(user)}
          />

          {/* Danh sách món yêu thích rút gọn trong Sidebar */}
          <FavoriteList
            onlyFavorites={filters.onlyFavorites}
            onToggleOnlyFavorites={() =>
              setFilters((prev) => ({
                ...prev,
                onlyFavorites: !prev.onlyFavorites,
              }))
            }
          />
        </aside>

        {/* Cột nội dung chính (9/12 trên Desktop) */}
        <div className="space-y-5 lg:col-span-9">
          {/* Thanh tiêu đề và nút Add Recipe */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Discover Recipes</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Showing {visibleRecipes.length} of {recipes.length}{" "}
                {recipes.length === 1 ? "recipe" : "recipes"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Nút bật/tắt Sidebar bộ lọc chỉ hiển thị trên Mobile/Tablet (ẩn từ lg trở lên) */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium shadow-sm lg:hidden"
              >
                <FiFilter size={16} />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-orange-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={openCreateForm}
                title={
                  user ? "Create a new recipe" : "Log in to create a recipe"
                }
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-700"
              >
                {user ? <FiPlus size={18} /> : <FiLock size={15} />}
                Add Recipe
              </button>
            </div>
          </div>

          {/* Thanh Tìm kiếm + Menu Sắp xếp nằm ngang gọn gàng */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              onSearchCommit={recordSearch}
            />
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          {/* Lưới hiển thị công thức (2 cột ở tablet/lg và 3 cột ở màn hình rộng xl khi có Sidebar) */}
          <RecipeList
            recipes={visibleRecipes}
            onEdit={openEditForm}
            onDelete={openDeleteDialog}
            gridClassName="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
            emptyMessage={
              searchQuery || activeFilterCount > 0
                ? "No recipes match your current search or filters. Try resetting filters!"
                : "No recipes found yet. Try adding your first dish!"
            }
          />
        </div>
      </div>

      {/* Modal Tạo / Sửa công thức */}
      {formOpen && (
        <RecipeForm
          key={editingRecipe ? editingRecipe.id : "new-recipe"}
          initialData={editingRecipe}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingRecipe(null);
          }}
        />
      )}

      {/* Hộp thoại xác nhận trước khi xóa công thức */}
      <ConfirmDialog
        open={Boolean(deletingRecipe)}
        title="Delete Recipe"
        message={
          deletingRecipe
            ? `Are you sure you want to delete "${deletingRecipe.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Recipe"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingRecipe(null)}
      />
    </section>
  );
}
