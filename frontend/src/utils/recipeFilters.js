/**
 * Bộ hàm tiện ích xử lý Tìm kiếm, Lọc đa tiêu chí và Sắp xếp danh sách công thức.
 * Tách riêng logic xử lý mảng khỏi giao diện giúp code gọn gàng và dễ kiểm thử.
 */

// Các tùy chọn lọc nhanh theo thời gian nấu (đơn vị: phút)
export const COOKING_TIME_OPTIONS = [
  { value: "all", label: "Any time" },
  { value: "15", label: "15 mins or less" },
  { value: "30", label: "Under 30 mins" },
  { value: "60", label: "Under 60 mins" },
];

// Các tùy chọn lọc nhanh theo số lượng khẩu phần
export const SERVINGS_OPTIONS = [
  { value: "all", label: "Any servings" },
  { value: "1-2", label: "1 – 2 servings" },
  { value: "3-4", label: "3 – 4 servings" },
  { value: "5+", label: "5+ servings" },
];

// Các tùy chọn sắp xếp theo yêu cầu đề bài: Ngày tạo, Điểm đánh giá và Tên (A-Z / Z-A)
export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "rating-desc", label: "Highest Rated" },
  { value: "rating-asc", label: "Lowest Rated" },
  { value: "title-asc", label: "Title (A → Z)" },
  { value: "title-desc", label: "Title (Z → A)" },
];

// Trạng thái bộ lọc mặc định ban đầu (không áp dụng điều kiện lọc nào)
export const DEFAULT_FILTERS = {
  category: "All",
  maxTime: "all",
  servings: "all",
  dietaryTags: [],
  onlyFavorites: false,
};

/**
 * Hàm tổng hợp: chạy lần lượt 3 bước Tìm kiếm -> Lọc -> Sắp xếp trên bản sao mảng công thức.
 * Không làm thay đổi (mutate) mảng gốc trong RecipeContext.
 */
export function filterAndSortRecipes(
  recipes,
  { searchQuery = "", filters = DEFAULT_FILTERS, sortBy = "newest", favorites = [] }
) {
  const keyword = searchQuery.trim().toLowerCase();

  // Bước 1 & 2: Lọc và tìm kiếm công thức khớp toàn bộ điều kiện đang bật
  const filtered = recipes.filter((recipe) => {
    // 1. Tìm kiếm theo từ khóa trong Tiêu đề, Mô tả hoặc danh sách Nguyên liệu
    if (keyword) {
      const inTitle = recipe.title?.toLowerCase().includes(keyword);
      const inDescription = recipe.description?.toLowerCase().includes(keyword);
      const inIngredients = (recipe.ingredients || []).some((ing) =>
        ing.toLowerCase().includes(keyword)
      );
      if (!inTitle && !inDescription && !inIngredients) {
        return false;
      }
    }

    // 2. Lọc theo danh mục món ăn (Breakfast, Lunch, Dinner, Dessert)
    if (filters.category !== "All" && recipe.category !== filters.category) {
      return false;
    }

    // 3. Lọc theo thời gian nấu tối đa (ví dụ <= 30 phút)
    if (filters.maxTime !== "all") {
      const limit = Number(filters.maxTime);
      if (Number(recipe.cookingTime) > limit) {
        return false;
      }
    }

    // 4. Lọc theo khoảng số khẩu phần (servings)
    if (filters.servings !== "all") {
      const count = Number(recipe.servings) || 0;
      if (filters.servings === "1-2" && (count < 1 || count > 2)) return false;
      if (filters.servings === "3-4" && (count < 3 || count > 4)) return false;
      if (filters.servings === "5+" && count < 5) return false;
    }

    // 5. Lọc theo chế độ ăn uống: công thức phải có ĐỦ tất cả thẻ chế độ ăn người dùng đã chọn
    if (filters.dietaryTags.length > 0) {
      const recipeTags = recipe.dietaryTags || [];
      const matchesAllTags = filters.dietaryTags.every((tag) =>
        recipeTags.includes(tag)
      );
      if (!matchesAllTags) {
        return false;
      }
    }

    // 6. Lọc chỉ hiển thị các công thức đã thả tim yêu thích
    if (filters.onlyFavorites && !favorites.includes(recipe.id)) {
      return false;
    }

    return true;
  });

  // Bước 3: Sắp xếp mảng kết quả theo tiêu chí được chọn trong SortDropdown
  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return (
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
        );
      case "rating-desc":
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      case "rating-asc":
        return (Number(a.rating) || 0) - (Number(b.rating) || 0);
      case "title-asc":
        return (a.title || "").localeCompare(b.title || "");
      case "title-desc":
        return (b.title || "").localeCompare(a.title || "");
      case "newest":
      default:
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
    }
  });
}

/**
 * Đếm số điều kiện lọc đang được kích hoạt (dùng để hiện huy hiệu đếm trên nút Filters).
 */
export function countActiveFilters(filters) {
  let count = 0;
  if (filters.category !== "All") count += 1;
  if (filters.maxTime !== "all") count += 1;
  if (filters.servings !== "all") count += 1;
  if (filters.onlyFavorites) count += 1;
  count += filters.dietaryTags.length;
  return count;
}