import { Router } from 'express';
import { z } from 'zod';
import * as ProcessingService from '../services/processing.service.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { requireIntParam, parsePositiveInt } from '../lib/validation.js';

const router = Router({ mergeParams: true });

const createRunSchema = z.object({
  sourceId: z.number().int().positive(),
  config: z.record(z.unknown()).default({}),
});

const updateRunSchema = z.object({
  config: z.record(z.unknown()).optional(),
});

// GET /api/projects/:projectId/processing-runs
router.get('/', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 20);
    const status = req.query.status as string | undefined;
    const sourceId = req.query.sourceId ? parseInt(String(req.query.sourceId), 10) : undefined;
    const result = await ProcessingService.listProcessingRuns(projectId, req.user!.organizationId, {
      page,
      limit,
      status,
      sourceId,
    });
    sendPaginated(res, result.runs, result.pagination);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/processing-runs/:runId
router.get('/:runId', authenticate, async (req, res, next) => {
  try {
    const runId = requireIntParam(req, 'runId');
    const projectId = requireIntParam(req, 'projectId');
    const result = await ProcessingService.getProcessingRun(runId, projectId, req.user!.organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/processing-runs/:runId/logs
router.get('/:runId/logs', authenticate, async (req, res, next) => {
  try {
    const runId = requireIntParam(req, 'runId');
    const projectId = requireIntParam(req, 'projectId');
    const result = await ProcessingService.getProcessingLogs(runId, projectId, req.user!.organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// POST /api/projects/:projectId/processing-runs
router.post('/', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const data = createRunSchema.parse(req.body);
    const result = await ProcessingService.createProcessingRun(projectId, req.user!.organizationId, data);
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/projects/:projectId/processing-runs/:runId
router.patch('/:runId', authenticate, async (req, res, next) => {
  try {
    const runId = requireIntParam(req, 'runId');
    const projectId = requireIntParam(req, 'projectId');
    const data = updateRunSchema.parse(req.body);
    const result = await ProcessingService.updateProcessingRun(runId, projectId, req.user!.organizationId, data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/projects/:projectId/processing-runs/:runId
router.delete('/:runId', authenticate, async (req, res, next) => {
  try {
    const runId = requireIntParam(req, 'runId');
    const projectId = requireIntParam(req, 'projectId');
    await ProcessingService.deleteProcessingRun(runId, projectId, req.user!.organizationId);
    sendSuccess(res, { message: 'Processing run deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
