import { Router } from 'express';
import { z } from 'zod';
import * as SourcesService from '../services/sources.service.js';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { requireIntParam, parsePositiveInt } from '../lib/validation.js';
import { FileError } from '../errors/index.js';
import fs from 'fs';
import path from 'path';

const router = Router({ mergeParams: true });

const updateSourceSchema = z.object({
  filename: z.string().min(1).optional(),
});

// GET /api/projects/:projectId/sources
router.get('/', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 20);
    const type = req.query.type as string | undefined;
    const status = req.query.status as string | undefined;
    const result = await SourcesService.listSources(projectId, req.user!.organizationId, {
      page,
      limit,
      type,
      status,
    });
    sendPaginated(res, result.sources, result.pagination);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/sources/:sourceId
router.get('/:sourceId', authenticate, async (req, res, next) => {
  try {
    const sourceId = requireIntParam(req, 'sourceId');
    const projectId = requireIntParam(req, 'projectId');
    const result = await SourcesService.getSource(sourceId, projectId, req.user!.organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/sources/:sourceId/download
router.get('/:sourceId/download', authenticate, async (req, res, next) => {
  try {
    const sourceId = requireIntParam(req, 'sourceId');
    const projectId = requireIntParam(req, 'projectId');
    const fileInfo = await SourcesService.getSourceFile(sourceId, projectId, req.user!.organizationId);

    if (!fs.existsSync(fileInfo.filepath)) {
      throw new FileError('File not found on disk');
    }

    res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.filename}"`);
    res.setHeader('Content-Type', fileInfo.mimetype);
    fs.createReadStream(fileInfo.filepath).pipe(res);
  } catch (error) {
    next(error);
  }
});

// POST /api/projects/:projectId/sources
router.post('/', authenticate, upload.single('file'), async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const file = req.file;

    if (!file) {
      throw new FileError('No file uploaded');
    }

    const result = await SourcesService.createSource(projectId, req.user!.organizationId, {
      type: (req.body.type as string) || 'file',
      filename: file.originalname,
      filepath: file.path,
      mimetype: file.mimetype,
      size: file.size,
    });
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/projects/:projectId/sources/:sourceId
router.patch('/:sourceId', authenticate, async (req, res, next) => {
  try {
    const sourceId = requireIntParam(req, 'sourceId');
    const projectId = requireIntParam(req, 'projectId');
    const data = updateSourceSchema.parse(req.body);
    const result = await SourcesService.updateSource(sourceId, projectId, req.user!.organizationId, data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/projects/:projectId/sources/:sourceId
router.delete('/:sourceId', authenticate, async (req, res, next) => {
  try {
    const sourceId = requireIntParam(req, 'sourceId');
    const projectId = requireIntParam(req, 'projectId');
    await SourcesService.deleteSource(sourceId, projectId, req.user!.organizationId);
    sendSuccess(res, { message: 'Source deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
