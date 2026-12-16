import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatar: true,
  dietaryPreferences: true,
  createdAt: true,
};

// Chuẩn hóa dữ liệu trả về (kèm alias username/avatarUrl để khớp mượt với Frontend BiteBook)
export const formatUser = (user) => {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    username: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    avatarUrl: user.avatar,
    dietaryPreferences: user.dietaryPreferences ?? [],
    createdAt: user.createdAt,
  };
};

// Bắt buộc đăng nhập (dùng cho tạo/sửa/xóa món, bình luận, đánh giá, meal plan)
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: USER_PUBLIC_SELECT,
    });

    if (!user) {
      return res.status(401).json({ message: 'Tài khoản không tồn tại hoặc đã bị xóa.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.' });
    }
    return res.status(401).json({ message: 'Token không hợp lệ.' });
  }
};

// Đăng nhập tùy chọn (dùng cho GET /api/recipes để biết user hiện tại đã thả tim/đánh giá món nào chưa)
export const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: USER_PUBLIC_SELECT,
      });
      if (user) req.user = user;
    }
  } catch {
    // Bỏ qua token lỗi để khách vãng lai vẫn xem được danh sách công thức
  }
  next();
};

// Kiểm tra vai trò (ví dụ: authorizeRoles('ADMIN'))
export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này.' });
  }
  next();
};

// Helper kiểm tra quyền Chủ sở hữu hoặc Admin (sẽ tái sử dụng ở Chặng 3 cho Recipe & Comment)
export const isOwnerOrAdmin = (user, resourceOwnerId) => {
  if (!user) return false;
  return user.role === 'ADMIN' || user.id === resourceOwnerId;
};
