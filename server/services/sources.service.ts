import { db } from '../db/index.js';
import { sources, processingRuns } from '../db/schema.js';
import { eq, and, isNull, count } from 'drizzle-orm';
import { NotFoundError } from '../errors/index.js';

export async function listSources(
  projectId: number,
  organizationId: number,
  options: { page: number; limit: number; type?: string; status?: string }
) {
  const offset = (options.page - 1) * options.limit;

  const conditions: any[] = [
    eq(sources.projectId, projectId),
    eq(sources.organizationId, organizationId),
    isNull(sources.deletedAt),
  ];
  if (options.type) conditions.push(eq(sources.type, options.type));
  if (options.status) conditions.push(eq(sources.status, options.status));

  const [totalResult] = await db
    .select({ count: count() })
    .from(sources)
    .where(and(...conditions));

  const total = totalResult.count;

  const sourceList = await db
    .select()
    .from(sources)
    .where(and(...conditions))
    .limit(options.limit)
    .offset(offset)
    .orderBy(sources.createdAt);

  return {
    sources: sourceList,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}

export async function getSource(sourceId: number, projectId: number, organizationId: number) {
  const [source] = await db
    .select()
    .from(sources)
    .where(
      and(
        eq(sources.id, sourceId),
        eq(sources.projectId, projectId),
        eq(sources.organizationId, organizationId),
        isNull(sources.deletedAt)
      )
    )
    .limit(1);

  if (!source) {
    throw new NotFoundError('Source');
  }

  return source;
}

export async function getSourceFile(sourceId: number, projectId: number, organizationId: number) {
  const source = await getSource(sourceId, projectId, organizationId);

  return {
    filepath: source.filepath,
    filename: source.filename,
    mimetype: source.mimetype,
  };
}

export async function createSource(
  projectId: number,
  organizationId: number,
  data: {
    type: string;
    filename: string;
    filepath: string;
    mimetype: string;
    size: number;
  }
) {
  const [source] = await db
    .insert(sources)
    .values({
      projectId,
      organizationId,
      type: data.type || 'file',
      filename: data.filename,
      filepath: data.filepath,
      mimetype: data.mimetype,
      size: data.size,
      status: 'pending',
    })
    .returning();

  return source;
}

export async function updateSource(
  sourceId: number,
  projectId: number,
  organizationId: number,
  data: { filename?: string }
) {
  await getSource(sourceId, projectId, organizationId);

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (data.filename !== undefined) updateData.filename = data.filename;

  const [updated] = await db
    .update(sources)
    .set(updateData)
    .where(
      and(
        eq(sources.id, sourceId),
        eq(sources.projectId, projectId),
        eq(sources.organizationId, organizationId)
      )
    )
    .returning();

  return updated;
}

export async function deleteSource(sourceId: number, projectId: number, organizationId: number) {
  await getSource(sourceId, projectId, organizationId);

  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .update(sources)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(sources.id, sourceId),
          eq(sources.projectId, projectId),
          eq(sources.organizationId, organizationId)
        )
      );

    await tx
      .update(processingRuns)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(processingRuns.sourceId, sourceId));
  });
}
