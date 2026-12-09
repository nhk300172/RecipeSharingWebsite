/**
 * Bộ hàm và hằng số hỗ trợ phân quyền người dùng (Authorization Helpers).
 * Giúp thống nhất quy tắc kiểm tra chủ sở hữu công thức trên toàn bộ ứng dụng.
 */

// Tài khoản Demo cố định dùng cho nút đăng nhập nhanh 1-click khi kiểm thử / thuyết trình
export const DEMO_ACCOUNT = {
  username: "DemoChef",
  email: "demo@recipeshare.com",
  password: "password123",
  avatarUrl:
    "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=200&auto=format&fit=crop",
};

/**
 * Kiểm tra xem người dùng hiện tại có phải là chủ sở hữu của công thức hay không.
 * - Đối chiếu theo authorEmail (không phân biệt hoa/thường) để dù người dùng đổi username
 *   trong ProfilePage thì vẫn giữ nguyên quyền Sửa/Xóa với các món đã tạo.
 * - 10 công thức mẫu mặc định trong db.json không có authorEmail nên trả về false
 *   (đóng vai trò bài đăng cộng đồng từ các đầu bếp khác).
 */
export function isRecipeOwner(recipe, user) {
  if (!recipe || !user || !recipe.authorEmail || !user.email) {
    return false;
  }
  return recipe.authorEmail.toLowerCase() === user.email.toLowerCase();
}