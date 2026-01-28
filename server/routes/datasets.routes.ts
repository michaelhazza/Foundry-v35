import { Router } from 'express';
import { z } from 'zod';
import * as DatasetsService from '../services/datasets.service.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { requireIntParam, parsePositiveInt } from '../lib/validation.js';
import fs from 'fs';

const router = Router({ mergeParams: true });

const createDatasetSchema = z.object({
  name: z.string().min(1),
  format: z.string().min(1),
  rowCount: z.number().int().positive(),
  fileUrl: z.string().min(1),
  metadata: z.record(z.unknown()).optional(),
});

const updateDatasetSchema = z.object({
  name: z.string().min(1).optional(),
});

// GET /api/projects/:projectId/datasets
router.get('/', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 20);
    const format = req.query.format as string | undefined;
    const result = await DatasetsService.listDatasets(projectId, req.user!.organizationId, {
      page,
      limit,
      format,
    });
    sendPaginated(res, result.datasets, result.pagination);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/datasets/:datasetId
router.get('/:datasetId', authenticate, async (req, res, next) => {
  try {
    const datasetId = requireIntParam(req, 'datasetId');
    const projectId = requireIntParam(req, 'projectId');
    const result = await DatasetsService.getDataset(datasetId, projectId, req.user!.organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/datasets/:datasetId/download
router.get('/:datasetId/download', authenticate, async (req, res, next) => {
  try {
    const datasetId = requireIntParam(req, 'datasetId');
    const projectId = requireIntParam(req, 'projectId');
    const fileInfo = await DatasetsService.getDatasetFile(datasetId, projectId, req.user!.organizationId);

    if (fileInfo.fileUrl && fs.existsSync(fileInfo.fileUrl)) {
      res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.filename}.${fileInfo.format}"`);
      fs.createReadStream(fileInfo.fileUrl).pipe(res);
    } else {
      sendSuccess(res, fileInfo);
    }
  } catch (error) {
    next(error);
  }
});

// POST /api/projects/:projectId/datasets
router.post('/', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const data = createDatasetSchema.parse(req.body);
    const result = await DatasetsService.createDataset(projectId, req.user!.organizationId, data);
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/projects/:projectId/datasets/:datasetId
router.patch('/:datasetId', authenticate, async (req, res, next) => {
  try {
    const datasetId = requireIntParam(req, 'datasetId');
    const projectId = requireIntParam(req, 'projectId');
    const data = updateDatasetSchema.parse(req.body);
    const result = await DatasetsService.updateDataset(datasetId, projectId, req.user!.organizationId, data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/projects/:projectId/datasets/:datasetId
router.delete('/:datasetId', authenticate, async (req, res, next) => {
  try {
    const datasetId = requireIntParam(req, 'datasetId');
    const projectId = requireIntParam(req, 'projectId');
    await DatasetsService.deleteDataset(datasetId, projectId, req.user!.organizationId);
    sendSuccess(res, { message: 'Dataset deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
