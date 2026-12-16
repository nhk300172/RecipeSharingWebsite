import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const slugify = (str) =>
  String(str || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '') || 'user';

const splitInstructions = (instructions) => {
  if (Array.isArray(instructions)) {
    return instructions.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof instructions === 'string') {
    return instructions
      .split(/(?<=\.)\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

async function loadDbJson() {
  const candidates = [
    path.resolve(__dirname, '../../frontend/db.json'),
    path.resolve(__dirname, '../../db.json'),
  ];

  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, 'utf-8');
      console.log(`Đã đọc dữ liệu từ: ${filePath}`);
      return JSON.parse(raw);
    } catch {
      // Thử đường dẫn tiếp theo
    }
  }

  throw new Error('Không tìm thấy file db.json ở frontend/ hoặc thư mục gốc.');
}

async function main() {
  const data = await loadDbJson();
  const rawRecipes = Array.isArray(data.recipes) ? data.recipes : [];

  // 1. Dọn dữ liệu cũ để tránh trùng lặp/rác từ lần seed trước
  await prisma.mealPlanItem.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.user.deleteMany();

  const defaultPasswordHash = await bcrypt.hash('password123', 10);
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  // Cache user theo email & theo tên để gắn đúng tác giả/người bình luận
  const userByEmail = new Map();
  const userByName = new Map();

  async function ensureUser({
    name,
    email,
    role = 'USER',
    avatar = null,
    dietaryPreferences = [],
    passwordHash = defaultPasswordHash,
  }) {
    const normalizedEmail = (email || `${slugify(name)}@bitebook.com`).toLowerCase().trim();
    if (userByEmail.has(normalizedEmail)) return userByEmail.get(normalizedEmail);

    const user = await prisma.user.create({
      data: {
        name: name || 'BiteBook Chef',
        email: normalizedEmail,
        passwordHash,
        role,
        avatar: avatar || null,
        dietaryPreferences,
      },
    });

    userByEmail.set(normalizedEmail, user);
    userByName.set(user.name.toLowerCase(), user);
    return user;
  }

  // 2. Tạo 2 tài khoản chính dùng để đăng nhập test & demo Portfolio
  const adminUser = await ensureUser({
    name: 'AdminChef',
    email: 'admin@recipeshare.com',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop',
    passwordHash: adminPasswordHash,
  });

  const demoUser = await ensureUser({
    name: 'DemoChef',
    email: 'demo@recipeshare.com',
    role: 'USER',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=200&auto=format&fit=crop',
    dietaryPreferences: ['high-protein'],
    passwordHash: defaultPasswordHash,
  });

  // 3. Nạp 10 công thức cùng tác giả, dinh dưỡng, bước làm, bình luận & đánh giá
  let commentCount = 0;
  let ratingCount = 0;

  for (const r of rawRecipes) {
    const authorName = r.author || 'DemoChef';
    const author =
      userByName.get(authorName.toLowerCase()) ||
      (await ensureUser({ name: authorName }));

    const info = r.nutritionalInfo || {};

    const recipe = await prisma.recipe.create({
      data: {
        title: r.title,
        description: r.description || '',
        category: r.category || 'Dinner',
        dietaryTags: Array.isArray(r.dietaryTags) ? r.dietaryTags : [],
        prepTime: 0,
        cookTime: Number(r.cookingTime) || 0,
        servings: Number(r.servings) || 1,
        image: r.image || null,
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
        steps: splitInstructions(r.instructions),
        calories: Math.round(Number(info.calories) || 0),
        protein: Number(info.protein) || 0,
        carbs: Number(info.carbs) || 0,
        fat: Number(info.fat) || 0,
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
        authorId: author.id,
      },
    });

    // Nạp comments mẫu của món ăn
    if (Array.isArray(r.comments)) {
      for (const c of r.comments) {
        const commenterEmail = c.authorEmail?.toLowerCase().trim();
        const commenterName = c.username || 'GuestChef';

        const commenter =
          (commenterEmail && userByEmail.get(commenterEmail)) ||
          userByName.get(commenterName.toLowerCase()) ||
          (await ensureUser({
            name: commenterName,
            email: commenterEmail,
            avatar: c.avatarUrl || null,
          }));

        await prisma.comment.create({
          data: {
            content: String(c.text || '').slice(0, 500),
            createdAt: c.timestamp ? new Date(c.timestamp) : new Date(),
            userId: commenter.id,
            recipeId: recipe.id,
          },
        });
        commentCount++;
      }
    }

    // Nạp 2 rating mẫu từ AdminChef và DemoChef bám sát điểm rating gốc
    const baseRating = Number(r.rating) || 4.5;
    const highScore = Math.min(5, Math.max(1, Math.ceil(baseRating)));
    const lowScore = Math.min(5, Math.max(1, Math.floor(baseRating)));

    await prisma.rating.createMany({
      data: [
        { userId: adminUser.id, recipeId: recipe.id, value: highScore },
        { userId: demoUser.id, recipeId: recipe.id, value: lowScore },
      ],
    });
    ratingCount += 2;
  }

  console.log(`Seed hoàn tất: ${userByEmail.size} users, ${rawRecipes.length} recipes, ${commentCount} comments, ${ratingCount} ratings.`);
  console.log('Tài khoản test:');
  console.log(' - ADMIN: admin@recipeshare.com / admin123');
  console.log(' - USER : demo@recipeshare.com  / password123');
}

main()
  .catch((err) => {
    console.error('Lỗi khi chạy seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
