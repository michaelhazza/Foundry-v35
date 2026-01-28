import { db } from '../db/index.js';
import { processingRuns } from '../db/schema.js';
import { eq, and, isNull, count } from 'drizzle-orm';
import { NotFoundError } from '../errors/index.js';

export async function listProcessingRuns(
  projectId: number,
  organizationId: number,
  options: { page: number; limit: number; status?: string; sourceId?: number }
) {
  const offset = (options.page - 1) * options.limit;

  const conditions: any[] = [
    eq(processingRuns.projectId, projectId),
    eq(processingRuns.organizationId, organizationId),
    isNull(processingRuns.deletedAt),
  ];
  if (options.status) conditions.push(eq(processingRuns.status, options.status));
  if (options.sourceId) conditions.push(eq(processingRuns.sourceId, options.sourceId));

  const [totalResult] = await db
    .select({ count: count() })
    .from(processingRuns)
    .where(and(...conditions));

  const total = totalResult.count;

  const runs = await db
    .select()
    .from(processingRuns)
    .where(and(...conditions))
    .limit(options.limit)
    .offset(offset)
    .orderBy(processingRuns.createdAt);

  return {
    runs,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}

export async function getProcessingRun(runId: number, projectId: number, organizationId: number) {
  const [run] = await db
    .select()
    .from(processingRuns)
    .where(
      and(
        eq(processingRuns.id, runId),
        eq(processingRuns.projectId, projectId),
        eq(processingRuns.organizationId, organizationId),
        isNull(processingRuns.deletedAt)
      )
    )
    .limit(1);

  if (!run) {
    throw new NotFoundError('Processing run');
  }

  return run;
}

export async function getProcessingLogs(runId: number, projectId: number, organizationId: number) {
  const run = await getProcessingRun(runId, projectId, organizationId);

  return {
    runId: run.id,
    logs: [
      {
        timestamp: run.createdAt.toISOString(),
        level: 'info',
        message: `Processing run ${run.id} created with status: ${run.status}`,
      },
      ...(run.error
        ? [{ timestamp: run.updatedAt.toISOString(), level: 'error', message: run.error }]
        : []),
    ],
  };
}

export async function createProcessingRun(
  projectId: number,
  organizationId: number,
  data: { sourceId: number; config: Record<string, unknown> }
) {
  const [run] = await db
    .insert(processingRuns)
    .values({
      projectId,
      organizationId,
      sourceId: data.sourceId,
      config: data.config,
      status: 'queued',
    })
    .returning();

  return run;
}

export async function updateProcessingRun(
  runId: number,
  projectId: number,
  organizationId: number,
  data: { config?: Record<string, unknown> }
) {
  await getProcessingRun(runId, projectId, organizationId);

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (data.config !== undefined) updateData.config = data.config;

  const [updated] = await db
    .update(processingRuns)
    .set(updateData)
    .where(
      and(
        eq(processingRuns.id, runId),
        eq(processingRuns.projectId, projectId),
        eq(processingRuns.organizationId, organizationId)
      )
    )
    .returning();

  return updated;
}

export async function deleteProcessingRun(runId: number, projectId: number, organizationId: number) {
  await getProcessingRun(runId, projectId, organizationId);

  const now = new Date();
  await db
    .update(processingRuns)
    .set({ deletedAt: now, updatedAt: now })
    .where(
      and(
        eq(processingRuns.id, runId),
        eq(processingRuns.projectId, projectId),
        eq(processingRuns.organizationId, organizationId)
      )
    );
}
