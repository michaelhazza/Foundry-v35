import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { db } from '../db/index.js';
import { users, organizations, passwordResetTokens } from '../db/schema.js';
import { eq, and, isNull, gt } from 'drizzle-orm';
import { config } from '../config.js';
import { UnauthorizedError, ConflictError, NotFoundError, ValidationError } from '../errors/index.js';

function generateToken(user: { id: number; email: string; role: string; organizationId: number }): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, organizationId: user.organizationId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiry }
  );
}

export async function register(data: {
  email: string;
  password: string;
  name: string;
  organizationName: string;
}) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, data.email))
    .limit(1);

  if (existing.length > 0) {
    throw new ConflictError('Email already registered');
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const slug = data.organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  return await db.transaction(async (tx) => {
    const [organization] = await tx
      .insert(organizations)
      .values({
        name: data.organizationName,
        slug,
      })
      .returning();

    const [user] = await tx
      .insert(users)
      .values({
        organizationId: organization.id,
        email: data.email,
        passwordHash,
        name: data.name,
        role: 'admin',
      })
      .returning();

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    });

    return {
      user: { id: user.id, email: user.email, name: user.name, role: user.role, organizationId: user.organizationId },
      organization: { id: organization.id, name: organization.name, slug: organization.slug },
      token,
    };
  });
}

export async function login(data: { email: string; password: string }) {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.email, data.email), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
  });

  return {
    user: { id: user.id, email: user.email, name: user.name, role: user.role, organizationId: user.organizationId },
    token,
  };
}

export async function getCurrentUser(userId: number) {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      organizationId: users.organizationId,
      orgName: organizations.name,
      orgSlug: organizations.slug,
    })
    .from(users)
    .innerJoin(organizations, eq(users.organizationId, organizations.id))
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User');
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    organizationId: user.organizationId,
    organization: { id: user.organizationId, name: user.orgName, slug: user.orgSlug },
  };
}

export async function forgotPassword(data: { email: string }) {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.email, data.email), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt,
  });
}

export async function resetPassword(data: { token: string; newPassword: string }) {
  const tokenHash = crypto.createHash('sha256').update(data.token).digest('hex');

  const [resetToken] = await db
    .select()
    .from(passwordResetTokens)
    .where(and(eq(passwordResetTokens.tokenHash, tokenHash), gt(passwordResetTokens.expiresAt, new Date())))
    .limit(1);

  if (!resetToken) {
    throw new ValidationError('Invalid or expired reset token');
  }

  const passwordHash = await bcrypt.hash(data.newPassword, 10);

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, resetToken.userId));

    await tx
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.userId, resetToken.userId));
  });
}

export async function changePassword(data: {
  userId: number;
  currentPassword: string;
  newPassword: string;
}) {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, data.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User');
  }

  const valid = await bcrypt.compare(data.currentPassword, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(data.newPassword, 10);

  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, data.userId));
}

export async function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as { exp: number };
    return {
      valid: true,
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
    };
  } catch {
    return { valid: false, expiresAt: '' };
  }
}
