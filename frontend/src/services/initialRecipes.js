/**
 * File cung cấp mảng 10 công thức nấu ăn mẫu ban đầu.
 * Được dùng làm dữ liệu dự phòng (seed data) nạp vào localStorage
 * khi Mock API (json-server) không chạy hoặc khi deploy bản static lên Netlify/Vercel.
 */
import dbData from "../../db.json";

export const INITIAL_RECIPES = dbData.recipes;