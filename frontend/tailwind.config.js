/**
 * File cấu hình Tailwind CSS cho toàn bộ dự án.
 * Chỉ định phạm vi file cần quét class và bật chế độ Dark Mode thủ công.
 */
/** @type {import('tailwindcss').Config} */
export default {
  // Danh sách các file chứa class Tailwind để trình biên dịch quét và sinh CSS tương ứng
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],

  // Kích hoạt Dark Mode dựa trên class "dark" gắn ở thẻ <html> (thay vì tự đổi theo hệ điều hành)
  darkMode: "class",

  theme: {
    // Nơi mở rộng thêm màu sắc, font chữ hoặc kích thước tùy chỉnh nếu cần sau này
    extend: {},
  },
  plugins: [],
};