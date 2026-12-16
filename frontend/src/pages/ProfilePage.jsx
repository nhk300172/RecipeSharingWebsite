/**
 * Trang quản lý hồ sơ cá nhân ứng với route "/profile".
 * Hiển thị thông tin tài khoản, sở thích ăn uống, 3 thẻ thống kê hoạt động có thể bấm chuyển tab nhanh
 * (số công thức đã tạo, số món yêu thích, số bình luận đã đăng), form sửa hồ sơ
 * và 3 tab chi tiết: Created Recipes / Favorited Recipes / My Comments.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiBookOpen,
  FiClock,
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

/** Định dạng thời gian hiển thị ngắn gọn cho từng bình luận (xử lý an toàn nếu thiếu timestamp). */
function formatCommentDate(timestamp) {
  if (!timestamp) return "Recently";
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return "Recently";
  return parsed.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { recipes, favorites, editRecipe, deleteRecipe } = useRecipes();

  // Trạng thái bật/tắt khung form chỉnh sửa hồ sơ
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  // Tab đang chọn: "created" | "favorites" | "comments"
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
          Manage your dietary preferences, created recipes, favorite dishes, and
          comment history.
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
  const favoritedRecipes = recipes.filter((r) =>
    favorites.some((favId) => String(favId) === String(r.id)),
  );

  // Gom toàn bộ bình luận của người dùng (ưu tiên khớp theo userId từ PostgreSQL) và sắp xếp mới nhất lên đầu
  const userComments = recipes
    .flatMap((recipe) =>
      (recipe.comments || [])
        .filter(
          (c) =>
            (c.userId && user.id && String(c.userId) === String(user.id)) ||
            (c.authorEmail &&
              c.authorEmail.toLowerCase() === user.email.toLowerCase()) ||
            (c.username &&
              c.username.toLowerCase() === user.username.toLowerCase()),
        )
        .map((comment) => ({
          ...comment,
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          recipeCategory: recipe.category,
          recipeImage: recipe.image,
        })),
    )
    .sort((a, b) => {
      const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return (
        (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA)
      );
    });

  // Xử lý lưu hồ sơ mới từ ProfileEditForm (bất đồng bộ qua PATCH /api/auth/me)
  const handleSaveProfile = async (updates) => {
    const result = await updateProfile(updates);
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
          key={user.id || user.email}
          user={user}
          onSave={handleSaveProfile}
          onCancel={() => setIsEditingProfile(false)}
        />
      )}

      {/* 3 thẻ tóm tắt hoạt động (bấm trực tiếp vào từng thẻ để mở tab tương ứng bên dưới) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab("created")}
          className={`flex items-center gap-4 rounded-2xl border bg-[var(--bg-surface)] p-4 text-left shadow-sm transition-colors ${
            activeTab === "created"
              ? "border-orange-500 ring-1 ring-orange-500/30"
              : "border-[var(--border-color)] hover:border-orange-400"
          }`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/40">
            <FiBookOpen size={20} />
          </span>
          <div>
            <p className="text-2xl font-bold">{createdRecipes.length}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Recipes Created
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("favorites")}
          className={`flex items-center gap-4 rounded-2xl border bg-[var(--bg-surface)] p-4 text-left shadow-sm transition-colors ${
            activeTab === "favorites"
              ? "border-orange-500 ring-1 ring-orange-500/30"
              : "border-[var(--border-color)] hover:border-orange-400"
          }`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/40">
            <FiHeart size={20} />
          </span>
          <div>
            <p className="text-2xl font-bold">{favoritedRecipes.length}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Favorite Recipes
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("comments")}
          className={`flex items-center gap-4 rounded-2xl border bg-[var(--bg-surface)] p-4 text-left shadow-sm transition-colors ${
            activeTab === "comments"
              ? "border-orange-500 ring-1 ring-orange-500/30"
              : "border-[var(--border-color)] hover:border-orange-400"
          }`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-900/40">
            <FiMessageSquare size={20} />
          </span>
          <div>
            <p className="text-2xl font-bold">{userComments.length}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Comments Posted
            </p>
          </div>
        </button>
      </div>

      {/* Thanh chuyển đổi giữa 3 danh sách: Món đã tạo, Món yêu thích và Bình luận của tôi */}
      <div>
        <div className="mb-4 flex gap-2 overflow-x-auto border-b border-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setActiveTab("created")}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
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
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "favorites"
                ? "border-orange-600 text-orange-600"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Favorited Recipes ({favoritedRecipes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("comments")}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "comments"
                ? "border-orange-600 text-orange-600"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            My Comments ({userComments.length})
          </button>
        </div>

        {/* Nội dung tương ứng với từng tab đang chọn */}
        {activeTab === "created" && (
          <RecipeList
            recipes={createdRecipes}
            onEdit={setEditingRecipe}
            onDelete={setDeletingRecipe}
            emptyMessage="You haven't created any recipes yet. Head to the Home page and click 'Add Recipe'!"
          />
        )}

        {activeTab === "favorites" && (
          <RecipeList
            recipes={favoritedRecipes}
            emptyMessage="You haven't favorited any recipes yet. Click the heart icon on any recipe card!"
          />
        )}

        {activeTab === "comments" && (
          <>
            {userComments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-600 dark:bg-sky-900/40">
                  <FiMessageSquare size={22} />
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  You haven&apos;t posted any comments yet. Open a recipe to
                  share your thoughts or cooking tips!
                </p>
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
                >
                  Explore Recipes
                  <FiArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {userComments.map((item, idx) => (
                  <li
                    key={`${item.recipeId}-${item.id ?? item.timestamp ?? idx}`}
                    className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm transition-colors hover:border-orange-400/70"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      {/* Ảnh nhỏ + tên công thức và thời gian đăng bình luận */}
                      <div className="flex items-start gap-3">
                        <Link
                          to={`/recipes/${item.recipeId}`}
                          className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[var(--border-color)] bg-orange-100 dark:bg-orange-950/40"
                        >
                          {item.recipeImage ? (
                            <img
                              src={item.recipeImage}
                              alt={item.recipeTitle}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-sm font-bold text-orange-600">
                              {item.recipeTitle?.charAt(0)?.toUpperCase() ||
                                "R"}
                            </span>
                          )}
                        </Link>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/recipes/${item.recipeId}`}
                              className="font-semibold text-[var(--text-primary)] transition-colors hover:text-orange-600"
                            >
                              {item.recipeTitle}
                            </Link>
                            {item.recipeCategory && (
                              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-medium text-orange-800 dark:bg-orange-900/40 dark:text-orange-200">
                                {item.recipeCategory}
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                            <FiClock size={12} />
                            <span>{formatCommentDate(item.timestamp)}</span>
                          </p>
                        </div>
                      </div>

                      {/* Liên kết nhảy thẳng tới trang chi tiết món ăn */}
                      <Link
                        to={`/recipes/${item.recipeId}`}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                      >
                        View Recipe
                        <FiArrowRight size={13} />
                      </Link>
                    </div>

                    {/* Nội dung bình luận đã đăng */}
                    <p className="mt-3 whitespace-pre-line break-words rounded-xl bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
                      {item.text}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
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
