import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { errorHandler } from './middleware/error-handler.js';
import { logger } from './lib/logger.js';
import { startJobProcessor } from './workers/job-processor.js';

import authRoutes from './routes/auth.routes.js';
import organizationsRoutes from './routes/organizations.routes.js';
import projectsRoutes from './routes/projects.routes.js';
import sourcesRoutes from './routes/sources.routes.js';
import processingRoutes from './routes/processing.routes.js';
import datasetsRoutes from './routes/datasets.routes.js';
import integrationsRoutes from './routes/integrations.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: config.isDev ? false : undefined,
}));
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
}));
app.use(rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/projects/:projectId/sources', sourcesRoutes);
app.use('/api/projects/:projectId/processing-runs', processingRoutes);
app.use('/api/projects/:projectId/datasets', datasetsRoutes);
app.use('/api/organizations/:organizationId/integrations', integrationsRoutes);

// Serve static files in production
if (!config.isDev) {
  const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Error handler (must be last)
app.use(errorHandler);

// Ensure upload directory exists
import fs from 'fs';
const uploadDir = '/tmp/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Start server
const host = config.isDev ? '127.0.0.1' : '0.0.0.0';
app.listen(config.port, host, () => {
  logger.info(`Server running on http://${host}:${config.port}`, {
    env: config.nodeEnv,
    port: config.port,
  });

  // Start background job processor
  startJobProcessor();
});

export default app;
