import { db } from '../db/index.js';
import { projects, sources, processingRuns, datasets } from '../db/schema.js';
import { eq, and, isNull, count, ilike } from 'drizzle-orm';
import { NotFoundError } from '../errors/index.js';

export async function listProjects(
  organizationId: number,
  options: { page: number; limit: number; search?: string }
) {
  const offset = (options.page - 1) * options.limit;

  const conditions = [eq(projects.organizationId, organizationId), isNull(projects.deletedAt)];
  if (options.search) {
    conditions.push(ilike(projects.name, `%${options.search}%`));
  }

  const [totalResult] = await db
    .select({ count: count() })
    .from(projects)
    .where(and(...conditions));

  const total = totalResult.count;

  const projectList = await db
    .select()
    .from(projects)
    .where(and(...conditions))
    .limit(options.limit)
    .offset(offset)
    .orderBy(projects.createdAt);

  return {
    projects: projectList,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
    },
  };
}

export async function getProject(projectId: number, organizationId: number) {
  const [project] = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.organizationId, organizationId),
        isNull(projects.deletedAt)
      )
    )
    .limit(1);

  if (!project) {
    throw new NotFoundError('Project');
  }

  return project;
}

export async function getProjectStats(projectId: number, organizationId: number) {
  await getProject(projectId, organizationId);

  const [sourceCount] = await db
    .select({ count: count() })
    .from(sources)
    .where(and(eq(sources.projectId, projectId), isNull(sources.deletedAt)));

  const [runCount] = await db
    .select({ count: count() })
    .from(processingRuns)
    .where(and(eq(processingRuns.projectId, projectId), isNull(processingRuns.deletedAt)));

  const [datasetCount] = await db
    .select({ count: count() })
    .from(datasets)
    .where(and(eq(datasets.projectId, projectId), isNull(datasets.deletedAt)));

  return {
    projectId,
    sourceCount: sourceCount.count,
    processingRunCount: runCount.count,
    datasetCount: datasetCount.count,
  };
}

export async function createProject(data: {
  organizationId: number;
  ownerId: number;
  name: string;
  description?: string;
}) {
  const [project] = await db
    .insert(projects)
    .values({
      organizationId: data.organizationId,
      ownerId: data.ownerId,
      name: data.name,
      description: data.description || null,
    })
    .returning();

  return project;
}

export async function updateProject(
  projectId: number,
  organizationId: number,
  data: { name?: string; description?: string }
) {
  const existing = await getProject(projectId, organizationId);

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;

  const [updated] = await db
    .update(projects)
    .set(updateData)
    .where(
      and(
        eq(projects.id, projectId),
        eq(projects.organizationId, organizationId)
      )
    )
    .returning();

  return updated;
}

export async function deleteProject(projectId: number, organizationId: number) {
  await getProject(projectId, organizationId);

  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .update(projects)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(projects.id, projectId), eq(projects.organizationId, organizationId)));

    await tx
      .update(sources)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(sources.projectId, projectId));

    await tx
      .update(processingRuns)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(processingRuns.projectId, projectId));

    await tx
      .update(datasets)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(datasets.projectId, projectId));
  });
}
