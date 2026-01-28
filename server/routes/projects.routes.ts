import { Router } from 'express';
import { z } from 'zod';
import * as ProjectsService from '../services/projects.service.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { requireIntParam, parsePositiveInt } from '../lib/validation.js';

const router = Router();

const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
});

// GET /api/projects
router.get('/', authenticate, async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 20);
    const search = req.query.search as string | undefined;
    const result = await ProjectsService.listProjects(req.user!.organizationId, { page, limit, search });
    sendPaginated(res, result.projects, result.pagination);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId
router.get('/:projectId', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const result = await ProjectsService.getProject(projectId, req.user!.organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:projectId/stats
router.get('/:projectId/stats', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const result = await ProjectsService.getProjectStats(projectId, req.user!.organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// POST /api/projects
router.post('/', authenticate, async (req, res, next) => {
  try {
    const data = createProjectSchema.parse(req.body);
    const result = await ProjectsService.createProject({
      organizationId: req.user!.organizationId,
      ownerId: req.user!.id,
      name: data.name,
      description: data.description,
    });
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/projects/:projectId
router.patch('/:projectId', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    const data = updateProjectSchema.parse(req.body);
    const result = await ProjectsService.updateProject(projectId, req.user!.organizationId, data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/projects/:projectId
router.delete('/:projectId', authenticate, async (req, res, next) => {
  try {
    const projectId = requireIntParam(req, 'projectId');
    await ProjectsService.deleteProject(projectId, req.user!.organizationId);
    sendSuccess(res, { message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
