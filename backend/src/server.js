import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import prisma from './config/prisma.js';
import authRoutes from './routes/auth.routes.js';
import recipeRoutes from './routes/recipe.routes.js';
import mealPlanRoutes from './routes/mealPlan.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Cho phép Express tin tưởng header proxy khi deploy trên Render/cloud
app.set('trust proxy', 1);

// Tách danh sách domain hợp lệ từ biến môi trường CLIENT_URL (hỗ trợ nhiều link cách nhau bởi dấu phẩy)
// Đồng thời tự cắt bỏ dấu "/" thừa ở cuối để tránh lỗi lệch origin khi deploy Vercel
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Cho phép request không có origin (Postman, PowerShell, health check của Render)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS bị chặn cho nguồn: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());

// Route gốc kiểm tra nhanh server đang hoạt động
app.get('/', (_req, res) => {
  res.json({ message: 'BiteBook API is running', health: '/api/health' });
});

// Route kiểm tra trạng thái kết nối Database (dùng để kiểm chứng sau khi deploy Render)
app.get('/api/health', async (_req, res) => {
  try {
    const recipeCount = await prisma.recipe.count();
    res.json({
      status: 'ok',
      database: 'connected',
      recipes: recipeCount,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// Khai báo các cụm Routes chính của hệ thống
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/meal-plan', mealPlanRoutes);

// Xử lý route không tồn tại (404)
app.use((_req, res) => {
  res.status(404).json({ message: 'API endpoint không tồn tại.' });
});

// Bộ xử lý lỗi tập trung cho toàn bộ Express server
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Lỗi máy chủ nội bộ.',
  });
});

app.listen(PORT, () => {
  console.log(`BiteBook API running at http://localhost:${PORT}`);
});
