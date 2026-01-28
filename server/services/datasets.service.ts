import { db } from '../db/index.js';
import { datasets } from '../db/schema.js';
import { eq, and, isNull, count } from 'drizzle-orm';
import { NotFoundError } from '../errors/index.js';

export async function listDatasets(
  projectId: number,
  organizationId: number,
  options: { page: number; limit: number; format?: string }
) {
  const offset = (options.page - 1) * options.limit;

  const conditions: any[] = [
    eq(datasets.projectId, projectId),
    eq(datasets.organizationId, organizationId),
    isNull(datasets.deletedAt),
  ];
  if (options.format) conditions.push(eq(datasets.format, options.format));

  const [totalResult] = await db
    .select({ count: count() })
    .from(datasets)
    .where(and(...conditions));

  const total = totalResult.count;

  const datasetList = await db
    .select()
    .from(datasets)
    .where(and(...conditions))
    .limit(options.limit)
    .offset(offset)
    .orderBy(datasets.createdAt);

  return {
    datasets: datasetList,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}

export async function getDataset(datasetId: number, projectId: number, organizationId: number) {
  const [dataset] = await db
    .select()
    .from(datasets)
    .where(
      and(
        eq(datasets.id, datasetId),
        eq(datasets.projectId, projectId),
        eq(datasets.organizationId, organizationId),
        isNull(datasets.deletedAt)
      )
    )
    .limit(1);

  if (!dataset) {
    throw new NotFoundError('Dataset');
  }

  return dataset;
}

export async function getDatasetFile(datasetId: number, projectId: number, organizationId: number) {
  const dataset = await getDataset(datasetId, projectId, organizationId);

  return {
    fileUrl: dataset.fileUrl,
    filename: dataset.name,
    format: dataset.format,
  };
}

export async function createDataset(
  projectId: number,
  organizationId: number,
  data: {
    name: string;
    format: string;
    rowCount: number;
    fileUrl: string;
    metadata?: Record<string, unknown>;
  }
) {
  const [dataset] = await db
    .insert(datasets)
    .values({
      projectId,
      organizationId,
      name: data.name,
      format: data.format,
      rowCount: data.rowCount,
      fileUrl: data.fileUrl,
      metadata: data.metadata || null,
    })
    .returning();

  return dataset;
}

export async function updateDataset(
  datasetId: number,
  projectId: number,
  organizationId: number,
  data: { name?: string }
) {
  await getDataset(datasetId, projectId, organizationId);

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (data.name !== undefined) updateData.name = data.name;

  const [updated] = await db
    .update(datasets)
    .set(updateData)
    .where(
      and(
        eq(datasets.id, datasetId),
        eq(datasets.projectId, projectId),
        eq(datasets.organizationId, organizationId)
      )
    )
    .returning();

  return updated;
}

export async function deleteDataset(datasetId: number, projectId: number, organizationId: number) {
  await getDataset(datasetId, projectId, organizationId);

  const now = new Date();
  await db
    .update(datasets)
    .set({ deletedAt: now, updatedAt: now })
    .where(
      and(
        eq(datasets.id, datasetId),
        eq(datasets.projectId, projectId),
        eq(datasets.organizationId, organizationId)
      )
    );
}
