/**
 * Trang quản lý hồ sơ cá nhân ứng với route "/profile".
 * Hiển thị thông tin tài khoản, sở thích ăn uống, thẻ thống kê hoạt động
 * (số công thức đã tạo, số món yêu thích, số bình luận đã đăng), form sửa hồ sơ
 * và 2 tab danh sách công thức đã tạo / đã yêu thích.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiBookOpen,
  FiEdit,
  FiHeart,
  FiMessageSquare,
  FiUser,
} from "react-icons/fi";
import { isAdmin, isRecipeOwner } from "../utils/authHelpers";
import { useAuth } from "../context/AuthContext";
import { useRecipes } from "../context/RecipeContext";
import ProfileEditForm from "../components/profile/ProfileEditForm";
import RecipeList from "../components/recipes/RecipeList";
import RecipeForm from "../components/recipes/RecipeForm";
import ConfirmDialog from "../components/common/ConfirmDialog";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { recipes, favorites, editRecipe, deleteRecipe } = useRecipes();

  // Trạng thái bật/tắt khung form chỉnh sửa hồ sơ
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  // Tab đang chọn: "created" (Món đã tạo) hoặc "favorites" (Món yêu thích)
  const [activeTab, setActiveTab] = useState("created");
  // Công thức đang mở sửa hoặc đang chờ xác nhận xóa ngay từ trang Profile
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [deletingRecipe, setDeletingRecipe] = useState(null);
  // Thông báo trạng thái khi cập nhật hồ sơ thành công
  const [statusMessage, setStatusMessage] = useState("");

  // Nếu người dùng chưa đăng nhập -> hiển thị thẻ mời Đăng nhập / Đăng ký
  if (!user) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/40">
          <FiUser size={26} />
        </div>
        <h1 className="mt-4 text-xl font-bold">Sign in to view your profile</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Manage your dietary preferences, created recipes, and favorite dishes.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login"
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
          >
            Log In
          </Link>
          <Link
            to="/register"
            className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-semibold hover:border-orange-500"
          >
            Register
          </Link>
        </div>
      </section>
    );
  }

  // Lọc danh sách công thức thuộc quyền sở hữu của người dùng hiện tại
  const createdRecipes = recipes.filter((r) => isRecipeOwner(r, user));

  // Lọc danh sách công thức người dùng đã bấm thả tim
  const favoritedRecipes = recipes.filter((r) => favorites.includes(r.id));

  // Đếm tổng số bình luận người dùng đã đăng trên toàn bộ các công thức
  const commentsPostedCount = recipes.reduce((total, recipe) => {
    const matches = (recipe.comments || []).filter(
      (c) =>
        (c.authorEmail && c.authorEmail === user.email) ||
        (c.username &&
          c.username.toLowerCase() === user.username.toLowerCase()),
    );
    return total + matches.length;
  }, 0);

  // Xử lý lưu hồ sơ mới từ ProfileEditForm
  const handleSaveProfile = (updates) => {
    const result = updateProfile(updates);
    if (result?.ok) {
      setIsEditingProfile(false);
      setStatusMessage("Profile updated successfully.");
    }
    return result;
  };

  // Lưu thay đổi khi sửa công thức ngay trong tab Created Recipes
  const handleEditRecipeSubmit = async (payload) => {
    if (!editingRecipe) return;
    await editRecipe(editingRecipe.id, payload);
    setEditingRecipe(null);
  };

  // Xóa công thức sau khi xác nhận
  const handleConfirmDelete = async () => {
    if (!deletingRecipe) return;
    await deleteRecipe(deletingRecipe.id);
    setDeletingRecipe(null);
  };

  return (
    <section className="space-y-6">
      {/* Banner thông báo cập nhật hồ sơ thành công */}
      {statusMessage && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-100 px-4 py-2.5 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Thẻ thông tin cá nhân: ảnh đại diện tròn, tên, email, nhãn chế độ ăn và nút Edit Profile */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="h-20 w-20 rounded-full border-2 border-orange-500 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-600 text-2xl font-bold text-white">
              {user.username.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            {/* Hiển thị tên người dùng kèm huy hiệu Admin nếu có quyền quản trị */}
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{user.username}</h1>
              {isAdmin(user) && (
                <span className="rounded-full bg-purple-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  Admin
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--text-secondary)]">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user.dietaryPreferences?.length > 0 ? (
                user.dietaryPreferences.map((pref) => (
                  <span
                    key={pref}
                    className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium capitalize text-orange-800 dark:bg-orange-900/40 dark:text-orange-200"
                  >
                    {pref}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[var(--text-secondary)]">
                  No dietary preferences selected
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsEditingProfile((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium hover:border-orange-500 hover:text-orange-600"
        >
          <FiEdit size={15} />
          {isEditingProfile ? "Close Editor" : "Edit Profile"}
        </button>
      </div>

      {/* Form chỉnh sửa hồ sơ (chỉ hiện khi bật isEditingProfile) */}
      {isEditingProfile && (
        <ProfileEditForm
          key={user.email}
          user={user}
          onSave={handleSaveProfile}
          onCancel={() => setIsEditingProfile(false)}
        />
      )}

      {/* 3 thẻ tóm tắt hoạt động của người dùng */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/40">
            <FiBookOpen size={20} />
          </span>
          <div>
            <p className="text-2xl font-bold">{createdRecipes.length}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Recipes Created
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/40">
            <FiHeart size={20} />
          </span>
          <div>
            <p className="text-2xl font-bold">{favoritedRecipes.length}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Favorite Recipes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-900/40">
            <FiMessageSquare size={20} />
          </span>
          <div>
            <p className="text-2xl font-bold">{commentsPostedCount}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Comments Posted
            </p>
          </div>
        </div>
      </div>

      {/* Thanh chuyển đổi giữa danh sách Món đã tạo và Món yêu thích */}
      <div>
        <div className="mb-4 flex gap-2 border-b border-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setActiveTab("created")}
            className={`border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "created"
                ? "border-orange-600 text-orange-600"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Created Recipes ({createdRecipes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("favorites")}
            className={`border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "favorites"
                ? "border-orange-600 text-orange-600"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Favorited Recipes ({favoritedRecipes.length})
          </button>
        </div>

        {/* Hiển thị lưới công thức tương ứng với tab đang chọn */}
        {activeTab === "created" ? (
          <RecipeList
            recipes={createdRecipes}
            onEdit={setEditingRecipe}
            onDelete={setDeletingRecipe}
            emptyMessage="You haven't created any recipes yet. Head to the Home page and click 'Add Recipe'!"
          />
        ) : (
          <RecipeList
            recipes={favoritedRecipes}
            emptyMessage="You haven't favorited any recipes yet. Click the heart icon on any recipe card!"
          />
        )}
      </div>

      {/* Modal sửa công thức từ trang Profile */}
      {editingRecipe && (
        <RecipeForm
          key={editingRecipe.id}
          initialData={editingRecipe}
          onSubmit={handleEditRecipeSubmit}
          onCancel={() => setEditingRecipe(null)}
        />
      )}

      {/* Hộp thoại xác nhận xóa công thức */}
      <ConfirmDialog
        open={Boolean(deletingRecipe)}
        title="Delete Recipe"
        message={
          deletingRecipe
            ? `Are you sure you want to delete "${deletingRecipe.title}"?`
            : ""
        }
        confirmLabel="Delete Recipe"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingRecipe(null)}
      />
    </section>
  );
}
