/**
 * Bộ hàm tiện ích kiểm tra tính hợp lệ của dữ liệu đầu vào (Form Validation).
 * Tách riêng ra thư mục utils giúp các form dùng lại thống nhất và dễ bảo trì.
 */

// Biểu thức chính quy (Regex) kiểm tra định dạng email cơ bản: có ký tự + "@" + tên miền + "." + đuôi miền
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Kiểm tra chuỗi email sau khi cắt khoảng trắng đầu/cuối có đúng định dạng không.
 */
export function isValidEmail(email) {
  return EMAIL_REGEX.test(email.trim());
}

/**
 * Kiểm tra đường dẫn ảnh (URL) hợp lệ với giao thức http:// hoặc https://.
 * Cho phép để trống (trả về true) vì ảnh đại diện là trường không bắt buộc.
 */
export function isValidUrl(value) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Kiểm tra dữ liệu form Đăng nhập (LoginForm):
 * - Email không được trống và phải đúng định dạng.
 * - Mật khẩu không được trống và tối thiểu 8 ký tự theo yêu cầu đề bài.
 * Trả về đối tượng errors (rỗng nếu toàn bộ đều hợp lệ).
 */
export function validateLoginForm({ email, password }) {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  return errors;
}

/**
 * Kiểm tra dữ liệu form Đăng ký (RegisterForm):
 * Kế thừa toàn bộ quy tắc kiểm tra email & mật khẩu từ validateLoginForm,
 * đồng thời kiểm tra thêm username (tối thiểu 3 ký tự) và định dạng avatarUrl (nếu có nhập).
 */
export function validateRegisterForm({ username, email, password, avatarUrl }) {
  const errors = validateLoginForm({ email, password });

  if (!username.trim()) {
    errors.username = "Username is required.";
  } else if (username.trim().length < 3) {
    errors.username = "Username must be at least 3 characters.";
  }

  if (!isValidUrl(avatarUrl)) {
    errors.avatarUrl = "Profile picture URL must start with http:// or https://.";
  }

  return errors;
}

/**
 * Kiểm tra dữ liệu form Tạo / Sửa công thức (RecipeForm):
 * - Bắt buộc có tiêu đề, ít nhất 1 nguyên liệu khác rỗng, hướng dẫn nấu và danh mục.
 * - Thời gian nấu và số khẩu phần phải lớn hơn 0.
 * - Đường dẫn ảnh (nếu có nhập) phải đúng chuẩn http:// hoặc https://.
 */
export function validateRecipeForm(data) {
  const errors = {};

  if (!data.title.trim()) {
    errors.title = "Recipe title is required.";
  }

  // Lọc bỏ các dòng nguyên liệu để trống hoặc chỉ chứa khoảng trắng
  const validIngredients = data.ingredients.map((i) => i.trim()).filter(Boolean);
  if (validIngredients.length === 0) {
    errors.ingredients = "Please add at least one ingredient.";
  }

  if (!data.instructions.trim()) {
    errors.instructions = "Cooking instructions are required.";
  }

  if (!data.cookingTime || Number(data.cookingTime) <= 0) {
    errors.cookingTime = "Cooking time must be greater than 0 minutes.";
  }

  if (!data.servings || Number(data.servings) <= 0) {
    errors.servings = "Servings must be at least 1.";
  }

  if (!data.category) {
    errors.category = "Please choose a category.";
  }

  if (!isValidUrl(data.image)) {
    errors.image = "Image URL must start with http:// or https://.";
  }

  return errors;
}

/**
 * Kiểm tra dữ liệu form Chỉnh sửa hồ sơ (ProfileEditForm):
 * - Username tối thiểu 3 ký tự.
 * - Đường dẫn ảnh đại diện (không bắt buộc) phải đúng định dạng URL nếu có nhập.
 */
export function validateProfileForm({ username, avatarUrl }) {
  const errors = {};

  if (!username.trim()) {
    errors.username = "Username is required.";
  } else if (username.trim().length < 3) {
    errors.username = "Username must be at least 3 characters.";
  }

  if (!isValidUrl(avatarUrl)) {
    errors.avatarUrl = "Avatar URL must start with http:// or https://.";
  }

  return errors;
}