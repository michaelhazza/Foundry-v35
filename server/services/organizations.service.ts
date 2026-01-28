import { db } from '../db/index.js';
import { organizations, users } from '../db/schema.js';
import { eq, and, isNull, count } from 'drizzle-orm';
import { NotFoundError, ConflictError } from '../errors/index.js';

export async function getOrganization(organizationId: number) {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) {
    throw new NotFoundError('Organization');
  }

  return org;
}

export async function listUsers(
  organizationId: number,
  options: { page: number; limit: number }
) {
  const offset = (options.page - 1) * options.limit;

  const [totalResult] = await db
    .select({ count: count() })
    .from(users)
    .where(and(eq(users.organizationId, organizationId), isNull(users.deletedAt)));

  const total = totalResult.count;

  const userList = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      organizationId: users.organizationId,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(and(eq(users.organizationId, organizationId), isNull(users.deletedAt)))
    .limit(options.limit)
    .offset(offset);

  return {
    users: userList,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}

export async function addUser(
  organizationId: number,
  data: { email: string; name: string; role: string }
) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, data.email))
    .limit(1);

  if (existing.length > 0) {
    throw new ConflictError('Email already registered');
  }

  const bcrypt = await import('bcrypt');
  const tempPassword = (await import('crypto')).randomBytes(16).toString('hex');
  const passwordHash = await bcrypt.default.hash(tempPassword, 10);

  const [user] = await db
    .insert(users)
    .values({
      organizationId,
      email: data.email,
      name: data.name,
      role: data.role,
      passwordHash,
    })
    .returning();

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    organizationId: user.organizationId,
    createdAt: user.createdAt,
  };
}

export async function updateOrganization(
  organizationId: number,
  data: { name?: string }
) {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) {
    throw new NotFoundError('Organization');
  }

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (data.name !== undefined) {
    updateData.name = data.name;
  }

  const [updated] = await db
    .update(organizations)
    .set(updateData)
    .where(eq(organizations.id, organizationId))
    .returning();

  return updated;
}
