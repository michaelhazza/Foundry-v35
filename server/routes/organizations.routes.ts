import { Router } from 'express';
import { z } from 'zod';
import * as OrganizationsService from '../services/organizations.service.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { requireIntParam, parsePositiveInt } from '../lib/validation.js';

const router = Router();

const updateOrgSchema = z.object({
  name: z.string().min(1).optional(),
});

const addUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(['user', 'admin']),
});

// GET /api/organizations/:organizationId
router.get('/:organizationId', authenticate, async (req, res, next) => {
  try {
    const organizationId = requireIntParam(req, 'organizationId');
    const result = await OrganizationsService.getOrganization(organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/:organizationId/users
router.get('/:organizationId/users', authenticate, async (req, res, next) => {
  try {
    const organizationId = requireIntParam(req, 'organizationId');
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 20);
    const result = await OrganizationsService.listUsers(organizationId, { page, limit });
    sendPaginated(res, result.users, result.pagination);
  } catch (error) {
    next(error);
  }
});

// POST /api/organizations/:organizationId/users
router.post('/:organizationId/users', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const organizationId = requireIntParam(req, 'organizationId');
    const data = addUserSchema.parse(req.body);
    const result = await OrganizationsService.addUser(organizationId, data);
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/organizations/:organizationId
router.patch('/:organizationId', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const organizationId = requireIntParam(req, 'organizationId');
    const data = updateOrgSchema.parse(req.body);
    const result = await OrganizationsService.updateOrganization(organizationId, data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

export default router;
