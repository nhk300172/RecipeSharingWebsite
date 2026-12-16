/**
 * Bộ hàm và hằng số hỗ trợ phân quyền người dùng (Authentication & RBAC Helpers).
 * Tách bạch 2 khái niệm:
 * - isRecipeOwner: kiểm tra đúng tác giả tạo món (dùng cho nhãn "Yours" và tab Created Recipes).
 * - canModifyRecipe: kiểm tra quyền Sửa/Xóa (bao gồm chủ sở hữu HOẶC tài khoản Admin).
 */

// Tài khoản người dùng thường (Demo) khớp với dữ liệu đã seed trong PostgreSQL
export const DEMO_ACCOUNT = {
  username: "DemoChef",
  email: "demo@recipeshare.com",
  password: "password123",
  role: "USER",
  avatarUrl:
    "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=200&auto=format&fit=crop",
};

// Tài khoản Quản trị viên (Admin) khớp với dữ liệu đã seed trong PostgreSQL
export const ADMIN_ACCOUNT = {
  username: "AdminChef",
  email: "admin@recipeshare.com",
  password: "admin123",
  role: "ADMIN",
  avatarUrl:
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop",
};

/**
 * Kiểm tra người dùng hiện tại có mang quyền Quản trị viên (Admin) hay không.
 * Chấp nhận cả "ADMIN" (từ PostgreSQL/Prisma) lẫn "admin" (tương thích ngược).
 */
export function isAdmin(user) {
  if (!user) return false;
  return (
    String(user.role || "").toLowerCase() === "admin" ||
    user.email?.toLowerCase() === ADMIN_ACCOUNT.email.toLowerCase()
  );
}

/**
 * Kiểm tra người dùng hiện tại có phải là tác giả tạo ra công thức này không.
 * Ưu tiên đối chiếu theo authorId (chuẩn khóa ngoại PostgreSQL),
 * dự phòng đối chiếu theo email tác giả nếu dữ liệu chỉ có authorEmail/authorInfo.
 */
export function isRecipeOwner(recipe, user) {
  if (!recipe || !user) return false;

  if (recipe.authorId && user.id) {
    return String(recipe.authorId) === String(user.id);
  }

  const recipeEmail = recipe.authorEmail || recipe.authorInfo?.email;
  if (!recipeEmail || !user.email) return false;
  return recipeEmail.toLowerCase() === user.email.toLowerCase();
}

/**
 * Kiểm tra quyền được phép Sửa (Edit) và Xóa (Delete) một công thức:
 * - Trả về true nếu là Admin (toàn quyền) HOẶC là tác giả của công thức đó.
 */
export function canModifyRecipe(recipe, user) {
  if (!recipe || !user) return false;
  return isAdmin(user) || isRecipeOwner(recipe, user);
}
