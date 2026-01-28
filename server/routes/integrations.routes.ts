import { Router } from 'express';
import { z } from 'zod';
import * as IntegrationsService from '../services/integrations.service.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { requireIntParam, parsePositiveInt } from '../lib/validation.js';

const router = Router({ mergeParams: true });

const createIntegrationSchema = z.object({
  type: z.string().min(1),
  name: z.string().min(1),
  credentials: z.record(z.unknown()),
});

const updateIntegrationSchema = z.object({
  name: z.string().min(1).optional(),
  credentials: z.record(z.unknown()).optional(),
});

// GET /api/organizations/:organizationId/integrations
router.get('/', authenticate, async (req, res, next) => {
  try {
    const organizationId = requireIntParam(req, 'organizationId');
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 20);
    const type = req.query.type as string | undefined;
    const result = await IntegrationsService.listIntegrations(organizationId, { page, limit, type });
    sendPaginated(res, result.integrations, result.pagination);
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/:organizationId/integrations/:integrationId
router.get('/:integrationId', authenticate, async (req, res, next) => {
  try {
    const integrationId = requireIntParam(req, 'integrationId');
    const organizationId = requireIntParam(req, 'organizationId');
    const result = await IntegrationsService.getIntegration(integrationId, organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/:organizationId/integrations/:integrationId/test
router.get('/:integrationId/test', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const integrationId = requireIntParam(req, 'integrationId');
    const organizationId = requireIntParam(req, 'organizationId');
    const result = await IntegrationsService.testIntegration(integrationId, organizationId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// POST /api/organizations/:organizationId/integrations
router.post('/', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const organizationId = requireIntParam(req, 'organizationId');
    const data = createIntegrationSchema.parse(req.body);
    const result = await IntegrationsService.createIntegration(organizationId, data);
    sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/organizations/:organizationId/integrations/:integrationId
router.patch('/:integrationId', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const integrationId = requireIntParam(req, 'integrationId');
    const organizationId = requireIntParam(req, 'organizationId');
    const data = updateIntegrationSchema.parse(req.body);
    const result = await IntegrationsService.updateIntegration(integrationId, organizationId, data);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/organizations/:organizationId/integrations/:integrationId
router.delete('/:integrationId', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const integrationId = requireIntParam(req, 'integrationId');
    const organizationId = requireIntParam(req, 'organizationId');
    await IntegrationsService.deleteIntegration(integrationId, organizationId);
    sendSuccess(res, { message: 'Integration deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
