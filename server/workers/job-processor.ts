import { db } from '../db/index.js';
import { processingRuns } from '../db/schema.js';
import { eq, and, isNull } from 'drizzle-orm';
import { logger } from '../lib/logger.js';

const POLL_INTERVAL = 10000;
let isRunning = false;

async function processJob(run: typeof processingRuns.$inferSelect): Promise<void> {
  logger.info('Processing job', { runId: run.id, sourceId: run.sourceId });

  try {
    await db
      .update(processingRuns)
      .set({ status: 'processing', updatedAt: new Date() })
      .where(eq(processingRuns.id, run.id));

    await new Promise((resolve) => setTimeout(resolve, 2000));

    await db
      .update(processingRuns)
      .set({
        status: 'completed',
        stats: { recordsProcessed: 0, timeElapsed: 2000, errorCount: 0 },
        updatedAt: new Date(),
      })
      .where(eq(processingRuns.id, run.id));

    logger.info('Job completed', { runId: run.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Job failed', { runId: run.id, error: message });

    await db
      .update(processingRuns)
      .set({
        status: 'failed',
        error: message,
        updatedAt: new Date(),
      })
      .where(eq(processingRuns.id, run.id));
  }
}

async function pollAndProcessJobs(): Promise<void> {
  if (isRunning) return;
  isRunning = true;

  try {
    const [nextJob] = await db
      .select()
      .from(processingRuns)
      .where(and(eq(processingRuns.status, 'queued'), isNull(processingRuns.deletedAt)))
      .limit(1);

    if (nextJob) {
      await processJob(nextJob);
    }
  } catch (error) {
    logger.error('Job polling error', {
      error: error instanceof Error ? error.message : 'Unknown',
    });
  } finally {
    isRunning = false;
  }
}

export function startJobProcessor(): void {
  logger.info('Starting job processor', { pollInterval: POLL_INTERVAL });
  setInterval(pollAndProcessJobs, POLL_INTERVAL);
}
