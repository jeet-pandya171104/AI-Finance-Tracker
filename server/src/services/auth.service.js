// server/src/services/auth.service.js
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { signAccessToken } from '../utils/jwt.js';
import { getDefaultCategoryTemplates } from '../../prisma/seed.js';

const SALT_ROUNDS = 12;

const sanitize = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  currency: user.currency,
  createdAt: user.createdAt,
});

export const registerUser = async ({ email, password, name }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.conflict('An account with that email already exists');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Create user + their default categories in a single transaction,
  // so a failed category insert doesn't leave a half-initialized user.
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: { email, passwordHash, name },
    });

    const templates = getDefaultCategoryTemplates();
    await tx.category.createMany({
      data: templates.map((c) => ({ ...c, userId: created.id })),
    });

    return created;
  });

  const token = signAccessToken({ sub: user.id, email: user.email });
  return { user: sanitize(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  // Same generic message whether the email exists or the password is wrong —
  // prevents account enumeration.
  if (!user) throw ApiError.unauthorized('Invalid email or password');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password');

  const token = signAccessToken({ sub: user.id, email: user.email });
  return { user: sanitize(user), token };
};