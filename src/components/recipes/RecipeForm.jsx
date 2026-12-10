/**
 * Biểu mẫu dạng Modal dùng chung cho cả Tạo mới và Chỉnh sửa công thức nấu ăn.
 * Hỗ trợ tự điền sẵn dữ liệu khi chỉnh sửa (initialData), danh sách nguyên liệu động (thêm/xóa dòng),
 * chọn thẻ chế độ ăn và nhập thông tin dinh dưỡng trên 1 khẩu phần.
 */
import { useState } from "react";
import { FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { DIETARY_OPTIONS, RECIPE_CATEGORIES } from "../../utils/constants";
import { validateRecipeForm } from "../../utils/validators";

/**
 * Tạo dữ liệu khởi tạo cho form:
 * - Nếu initialData = null -> trả về form trống với giá trị mặc định (chế độ Tạo mới).
 * - Nếu có initialData -> sao chép dữ liệu món ăn hiện tại để điền sẵn (chế độ Chỉnh sửa).
 */
function buildInitialState(initialData) {
  if (!initialData) {
    return {
      title: "",
      description: "",
      ingredients: [""],
      instructions: "",
      cookingTime: 30,
      servings: 2,
      category: "Dinner",
      image: "",
      dietaryTags: [],
      nutritionalInfo: {
        calories: 350,
        protein: 15,
        fat: 12,
        carbs: 40,
      },
    };
  }

  return {
    title: initialData.title || "",
    description: initialData.description || "",
    ingredients:
      initialData.ingredients && initialData.ingredients.length > 0
        ? [...initialData.ingredients]
        : [""],
    instructions: initialData.instructions || "",
    cookingTime: initialData.cookingTime ?? 30,
    servings: initialData.servings ?? 2,
    category: initialData.category || "Dinner",
    image: initialData.image || "",
    dietaryTags: initialData.dietaryTags ? [...initialData.dietaryTags] : [],
    nutritionalInfo: {
      calories: initialData.nutritionalInfo?.calories ?? 350,
      protein: initialData.nutritionalInfo?.protein ?? 15,
      fat: initialData.nutritionalInfo?.fat ?? 12,
      carbs: initialData.nutritionalInfo?.carbs ?? 40,
    },
  };
}

export default function RecipeForm({ initialData = null, onSubmit, onCancel }) {
  // State lưu toàn bộ dữ liệu các ô nhập trong form
  const [formData, setFormData] = useState(() =>
    buildInitialState(initialData),
  );
  // State lưu lỗi validation theo từng trường
  const [errors, setErrors] = useState({});
  // Cờ khóa nút Submit trong lúc đang gửi dữ liệu lên API tránh bấm đúp
  const [submitting, setSubmitting] = useState(false);

  // Xác định đang mở form ở chế độ Sửa hay Tạo mới
  const isEditMode = Boolean(initialData);

  // Cập nhật các trường văn bản/số thông thường và xóa thông báo lỗi cũ của trường đó
  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Cập nhật các chỉ số dinh dưỡng (chặn số âm bằng Math.max(0, ...))
  const handleNutritionChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      nutritionalInfo: {
        ...prev.nutritionalInfo,
        [name]: value === "" ? "" : Math.max(0, Number(value)),
      },
    }));
  };

  // Cập nhật nội dung của một dòng nguyên liệu theo vị trí index
  const handleIngredientChange = (index, value) => {
    setFormData((prev) => {
      const next = [...prev.ingredients];
      next[index] = value;
      return { ...prev, ingredients: next };
    });
    setErrors((prev) => ({ ...prev, ingredients: "" }));
  };

  // Thêm một ô nhập nguyên liệu mới vào cuối danh sách
  const addIngredientRow = () => {
    setFormData((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, ""],
    }));
  };

  // Xóa một dòng nguyên liệu (luôn giữ lại ít nhất 1 ô trống nếu chỉ còn 1 dòng)
  const removeIngredientRow = (index) => {
    setFormData((prev) => {
      if (prev.ingredients.length === 1) return { ...prev, ingredients: [""] };
      return {
        ...prev,
        ingredients: prev.ingredients.filter((_, i) => i !== index),
      };
    });
  };

  // Bật/tắt một thẻ chế độ ăn (vegetarian, gluten-free, low-calorie, high-protein)
  const toggleDietaryTag = (tag) => {
    setFormData((prev) => {
      const exists = prev.dietaryTags.includes(tag);
      return {
        ...prev,
        dietaryTags: exists
          ? prev.dietaryTags.filter((t) => t !== tag)
          : [...prev.dietaryTags, tag],
      };
    });
  };

  // Kiểm tra hợp lệ, chuẩn hóa dữ liệu và gọi callback onSubmit từ component cha
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateRecipeForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim(),
        // Lọc sạch các dòng nguyên liệu trống trước khi lưu
        ingredients: formData.ingredients.map((i) => i.trim()).filter(Boolean),
        instructions: formData.instructions.trim(),
        cookingTime: Number(formData.cookingTime),
        servings: Number(formData.servings),
        category: formData.category,
        image: formData.image.trim(),
        dietaryTags: formData.dietaryTags,
        nutritionalInfo: {
          calories: Number(formData.nutritionalInfo.calories) || 0,
          protein: Number(formData.nutritionalInfo.protein) || 0,
          fat: Number(formData.nutritionalInfo.fat) || 0,
          carbs: Number(formData.nutritionalInfo.carbs) || 0,
        },
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    // Khung nền mờ của modal; hộp form bên trong có max-h-[90vh] để tự cuộn khi nội dung dài
    <div
      className="fixed inset-0 z-40 !mt-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-xl">
        {/* Thanh tiêu đề modal và nút X đóng */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {isEditMode ? "Edit Recipe" : "Add New Recipe"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close recipe form"
            className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Ô nhập tiêu đề món ăn (bắt buộc) */}
          <div>
            <label
              htmlFor="recipe-title"
              className="mb-1 block text-sm font-medium"
            >
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="recipe-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleFieldChange}
              placeholder="e.g., Creamy Mushroom Risotto"
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title}</p>
            )}
          </div>

          {/* Ô nhập mô tả ngắn (tùy chọn) */}
          <div>
            <label
              htmlFor="recipe-desc"
              className="mb-1 block text-sm font-medium"
            >
              Description{" "}
              <span className="text-xs text-[var(--text-secondary)]">
                (optional)
              </span>
            </label>
            <textarea
              id="recipe-desc"
              name="description"
              rows={2}
              value={formData.description}
              onChange={handleFieldChange}
              placeholder="Short summary of your dish..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>

          {/* Hàng 3 cột: Danh mục, Thời gian nấu (phút) và Số khẩu phần */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="recipe-category"
                className="mb-1 block text-sm font-medium"
              >
                Category
              </label>
              <select
                id="recipe-category"
                name="category"
                value={formData.category}
                onChange={handleFieldChange}
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              >
                {RECIPE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-red-500">{errors.category}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="recipe-time"
                className="mb-1 block text-sm font-medium"
              >
                Cooking Time (mins)
              </label>
              <input
                id="recipe-time"
                name="cookingTime"
                type="number"
                min="1"
                value={formData.cookingTime}
                onChange={handleFieldChange}
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
              {errors.cookingTime && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.cookingTime}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="recipe-servings"
                className="mb-1 block text-sm font-medium"
              >
                Servings
              </label>
              <input
                id="recipe-servings"
                name="servings"
                type="number"
                min="1"
                value={formData.servings}
                onChange={handleFieldChange}
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
              {errors.servings && (
                <p className="mt-1 text-xs text-red-500">{errors.servings}</p>
              )}
            </div>
          </div>

          {/* Đường dẫn ảnh minh họa món ăn (tùy chọn) */}
          <div>
            <label
              htmlFor="recipe-image"
              className="mb-1 block text-sm font-medium"
            >
              Image URL{" "}
              <span className="text-xs text-[var(--text-secondary)]">
                (optional)
              </span>
            </label>
            <input
              id="recipe-image"
              name="image"
              type="url"
              value={formData.image}
              onChange={handleFieldChange}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
            {errors.image && (
              <p className="mt-1 text-xs text-red-500">{errors.image}</p>
            )}
          </div>

          {/* Danh sách nguyên liệu động: cho phép thêm mới hoặc xóa từng dòng */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-sm font-medium">
                Ingredients <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={addIngredientRow}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/40"
              >
                <FiPlus size={14} /> Add Ingredient
              </button>
            </div>

            <div className="space-y-2">
              {formData.ingredients.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      handleIngredientChange(idx, e.target.value)
                    }
                    placeholder={`Ingredient #${idx + 1} (e.g., 200g spaghetti)`}
                    className="flex-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(idx)}
                    aria-label={`Remove ingredient ${idx + 1}`}
                    className="rounded-lg border border-[var(--border-color)] px-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            {errors.ingredients && (
              <p className="mt-1 text-xs text-red-500">{errors.ingredients}</p>
            )}
          </div>

          {/* Ô nhập các bước hướng dẫn chế biến */}
          <div>
            <label
              htmlFor="recipe-instructions"
              className="mb-1 block text-sm font-medium"
            >
              Instructions <span className="text-red-500">*</span>
            </label>
            <textarea
              id="recipe-instructions"
              name="instructions"
              rows={4}
              value={formData.instructions}
              onChange={handleFieldChange}
              placeholder="Step-by-step cooking instructions..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
            {errors.instructions && (
              <p className="mt-1 text-xs text-red-500">{errors.instructions}</p>
            )}
          </div>

          {/* Nhóm nút bật/tắt nhãn chế độ ăn uống */}
          <div>
            <span className="mb-1.5 block text-sm font-medium">
              Dietary Tags
            </span>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((opt) => {
                const checked = formData.dietaryTags.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleDietaryTag(opt.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      checked
                        ? "border-orange-600 bg-orange-600 text-white"
                        : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-orange-500"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 ô nhập thông tin dinh dưỡng quy ước trên 1 khẩu phần (per serving) */}
          <div>
            <span className="mb-1.5 block text-sm font-medium">
              Nutrition per Serving{" "}
              <span className="text-xs text-[var(--text-secondary)]">
                (optional)
              </span>
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { key: "calories", label: "Calories (kcal)" },
                { key: "protein", label: "Protein (g)" },
                { key: "fat", label: "Fat (g)" },
                { key: "carbs", label: "Carbs (g)" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label
                    htmlFor={`nutr-${key}`}
                    className="mb-1 block text-xs text-[var(--text-secondary)]"
                  >
                    {label}
                  </label>
                  <input
                    id={`nutr-${key}`}
                    name={key}
                    type="number"
                    min="0"
                    value={formData.nutritionalInfo[key]}
                    onChange={handleNutritionChange}
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-sm focus:border-orange-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Thanh nút Hủy và Lưu/Tạo công thức ở cuối modal */}
          <div className="flex justify-end gap-3 border-t border-[var(--border-color)] pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditMode
                  ? "Save Changes"
                  : "Create Recipe"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
