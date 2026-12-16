import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { formatUser } from '../middleware/auth.middleware.js';

const signToken = (user) =>
  jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const {
      name,
      username,
      email,
      password,
      avatar,
      avatarUrl,
      dietaryPreferences,
    } = req.body;

    const displayName = (name || username || '').trim();
    const normalizedEmail = (email || '').toLowerCase().trim();

    if (!displayName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ tên, email và mật khẩu.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({ message: 'Email này đã được đăng ký.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    // Luôn gán role = USER khi tự đăng ký (không nhận role từ client để tránh leo thang đặc quyền)
    const user = await prisma.user.create({
      data: {
        name: displayName,
        email: normalizedEmail,
        passwordHash,
        role: 'USER',
        avatar: avatar || avatarUrl || null,
        dietaryPreferences: Array.isArray(dietaryPreferences) ? dietaryPreferences : [],
      },
    });

    const token = signToken(user);

    res.status(201).json({
      message: 'Đăng ký thành công.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    const token = signToken(user);

    res.json({
      message: 'Đăng nhập thành công.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ user: formatUser(req.user) });
};

// PATCH /api/auth/me
export const updateMe = async (req, res, next) => {
  try {
    const { name, username, avatar, avatarUrl, dietaryPreferences } = req.body;
    const dataToUpdate = {};

    const nextName = name ?? username;
    if (nextName !== undefined) {
      const trimmed = String(nextName).trim();
      if (!trimmed) {
        return res.status(400).json({ message: 'Tên hiển thị không được để trống.' });
      }
      dataToUpdate.name = trimmed;
    }

    const nextAvatar = avatar ?? avatarUrl;
    if (nextAvatar !== undefined) {
      dataToUpdate.avatar = nextAvatar ? String(nextAvatar).trim() : null;
    }

    if (dietaryPreferences !== undefined) {
      if (!Array.isArray(dietaryPreferences)) {
        return res.status(400).json({ message: 'dietaryPreferences phải là một mảng.' });
      }
      dataToUpdate.dietaryPreferences = dietaryPreferences;
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: dataToUpdate,
    });

    res.json({
      message: 'Cập nhật hồ sơ thành công.',
      user: formatUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};
