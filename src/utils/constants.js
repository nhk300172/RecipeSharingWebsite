/**
 * Lưu các hằng số dùng chung trong toàn ứng dụng (danh mục món ăn và thẻ chế độ ăn).
 * Tách riêng ra file .js thuần giúp tái sử dụng ở nhiều component (RecipeForm, ProfileEditForm, FilterBar)
 * và tránh cảnh báo Fast Refresh của ESLint khi export hằng số cùng component.
 */

// 4 danh mục công thức mặc định theo yêu cầu đề bài
export const RECIPE_CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Dessert"];

// Danh sách các tùy chọn chế độ ăn uống (value dùng để lưu dữ liệu, label dùng để hiển thị)
export const DIETARY_OPTIONS = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "gluten-free", label: "Gluten-Free" },
  { value: "low-calorie", label: "Low-Calorie" },
  { value: "high-protein", label: "High-Protein" },
];