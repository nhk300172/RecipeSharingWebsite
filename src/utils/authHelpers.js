/**
 * Bộ hàm và hằng số hỗ trợ phân quyền người dùng (Authentication & RBAC Helpers).
 * Tách bạch 2 khái niệm:
 * - isRecipeOwner: kiểm tra đúng tác giả tạo món (dùng cho nhãn "Yours" và tab Created Recipes).
 * - canModifyRecipe: kiểm tra quyền Sửa/Xóa (bao gồm chủ sở hữu HOẶC tài khoản Admin).
 */

// Tài khoản người dùng thường (Demo) phục vụ test 1-click ở vai trò User
export const DEMO_ACCOUNT = {
  username: "DemoChef",
  email: "demo@recipeshare.com",
  password: "password123",
  role: "user",
  avatarUrl:
    "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=200&auto=format&fit=crop",
};

// Tài khoản Quản trị viên (Admin) có quyền Sửa/Xóa mọi công thức kể cả 10 món mẫu trong db.json
export const ADMIN_ACCOUNT = {
  username: "AdminChef",
  email: "admin@recipeshare.com",
  password: "admin1234",
  role: "admin",
  avatarUrl:
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop",
};

/**
 * Kiểm tra người dùng hiện tại có mang quyền Quản trị viên (Admin) hay không.
 * Kiểm tra song song cả trường role lẫn email cố định để tương thích dữ liệu cũ trong localStorage.
 */
export function isAdmin(user) {
  if (!user) return false;
  return (
    user.role === "admin" ||
    user.email?.toLowerCase() === ADMIN_ACCOUNT.email.toLowerCase()
  );
}

/**
 * Kiểm tra người dùng hiện tại có phải là tác giả tạo ra công thức này không.
 * Đối chiếu theo authorEmail để dù người dùng đổi username vẫn giữ nguyên quyền sở hữu.
 */
export function isRecipeOwner(recipe, user) {
  if (!recipe || !user || !recipe.authorEmail || !user.email) {
    return false;
  }
  return recipe.authorEmail.toLowerCase() === user.email.toLowerCase();
}

/**
 * Kiểm tra quyền được phép Sửa (Edit) và Xóa (Delete) một công thức:
 * - Trả về true nếu là Admin (toàn quyền) HOẶC là tác giả của công thức đó.
 */
export function canModifyRecipe(recipe, user) {
  if (!recipe || !user) return false;
  return isAdmin(user) || isRecipeOwner(recipe, user);
}