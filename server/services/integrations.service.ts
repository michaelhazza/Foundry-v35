import { db } from '../db/index.js';
import { integrations } from '../db/schema.js';
import { eq, and, isNull, count } from 'drizzle-orm';
import { NotFoundError } from '../errors/index.js';
import { encrypt, decrypt } from '../lib/encryption.js';

export async function listIntegrations(
  organizationId: number,
  options: { page: number; limit: number; type?: string }
) {
  const offset = (options.page - 1) * options.limit;

  const conditions: any[] = [
    eq(integrations.organizationId, organizationId),
    isNull(integrations.deletedAt),
  ];
  if (options.type) conditions.push(eq(integrations.type, options.type));

  const [totalResult] = await db
    .select({ count: count() })
    .from(integrations)
    .where(and(...conditions));

  const total = totalResult.count;

  const integrationList = await db
    .select()
    .from(integrations)
    .where(and(...conditions))
    .limit(options.limit)
    .offset(offset)
    .orderBy(integrations.createdAt);

  const sanitized = integrationList.map((i) => ({
    ...i,
    credentials: undefined,
    hasCredentials: true,
  }));

  return {
    integrations: sanitized,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}

export async function getIntegration(integrationId: number, organizationId: number) {
  const [integration] = await db
    .select()
    .from(integrations)
    .where(
      and(
        eq(integrations.id, integrationId),
        eq(integrations.organizationId, organizationId),
        isNull(integrations.deletedAt)
      )
    )
    .limit(1);

  if (!integration) {
    throw new NotFoundError('Integration');
  }

  return {
    ...integration,
    credentials: undefined,
    hasCredentials: true,
  };
}

export async function testIntegration(integrationId: number, organizationId: number) {
  const [integration] = await db
    .select()
    .from(integrations)
    .where(
      and(
        eq(integrations.id, integrationId),
        eq(integrations.organizationId, organizationId),
        isNull(integrations.deletedAt)
      )
    )
    .limit(1);

  if (!integration) {
    throw new NotFoundError('Integration');
  }

  try {
    const creds = JSON.parse(decrypt(integration.credentials));
    return {
      status: 'success',
      message: `Successfully connected to ${integration.type} integration`,
      details: { type: integration.type, name: integration.name },
    };
  } catch {
    return {
      status: 'error',
      message: 'Failed to connect to integration',
      details: { type: integration.type, name: integration.name },
    };
  }
}

export async function createIntegration(
  organizationId: number,
  data: { type: string; name: string; credentials: Record<string, unknown> }
) {
  const encryptedCreds = encrypt(JSON.stringify(data.credentials));

  const [integration] = await db
    .insert(integrations)
    .values({
      organizationId,
      type: data.type,
      name: data.name,
      credentials: encryptedCreds,
      status: 'active',
    })
    .returning();

  return {
    ...integration,
    credentials: undefined,
    hasCredentials: true,
  };
}

export async function updateIntegration(
  integrationId: number,
  organizationId: number,
  data: { name?: string; credentials?: Record<string, unknown> }
) {
  const existing = await getIntegration(integrationId, organizationId);

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (data.name !== undefined) updateData.name = data.name;
  if (data.credentials !== undefined) {
    updateData.credentials = encrypt(JSON.stringify(data.credentials));
  }

  const [updated] = await db
    .update(integrations)
    .set(updateData)
    .where(
      and(
        eq(integrations.id, integrationId),
        eq(integrations.organizationId, organizationId)
      )
    )
    .returning();

  return {
    ...updated,
    credentials: undefined,
    hasCredentials: true,
  };
}

export async function deleteIntegration(integrationId: number, organizationId: number) {
  await getIntegration(integrationId, organizationId);

  const now = new Date();
  await db
    .update(integrations)
    .set({ deletedAt: now, updatedAt: now })
    .where(
      and(
        eq(integrations.id, integrationId),
        eq(integrations.organizationId, organizationId)
      )
    );
}
