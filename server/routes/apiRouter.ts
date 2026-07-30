import { Router } from 'express';
import { container } from '../container';
import { UserController } from '../controllers/userController';
import { ProjectController } from '../controllers/projectController';
import { UploadController } from '../controllers/uploadController';
import { RequirementController } from '../controllers/requirementController';
import { ClipPlannerController } from '../controllers/clipPlannerController';
import { PipelineController } from '../controllers/pipelineController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

import { ClipReviewController } from '../controllers/clipReviewController';
import { ClipReviewService } from '../services/clipReviewService';

const apiRouter = Router();

const clipReviewService = new ClipReviewService();
const clipReviewController = new ClipReviewController(clipReviewService);

const userController = new UserController(container.userService);
const projectController = new ProjectController(container.projectService, container.clipService);
const uploadController = new UploadController(container.uploadService);
const requirementController = new RequirementController(container.requirementAnalyzerService);
const clipPlannerController = new ClipPlannerController(container.clipPlannerService);
const pipelineController = new PipelineController(container.pipelineEngineService);

// Health check
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'AI Video Clipper Backend Services Architecture'
  });
});

// Session Token Sync Route
apiRouter.post('/auth/session', (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ success: false, error: 'Token required' });
  }

  res.cookie('auth_token', token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 86400000 // 24 hours
  });

  res.json({ success: true, message: 'Session cookie created successfully' });
});

// User routes
apiRouter.get('/users', authMiddleware, requireRole(['admin']), userController.getUsers);
apiRouter.patch('/users/:userId/role', authMiddleware, requireRole(['admin']), userController.updateUserRole);

// Project & Video Clipping routes
apiRouter.post('/projects', authMiddleware, requireRole(['editor', 'admin']), projectController.createProject);
apiRouter.get('/projects', authMiddleware, requireRole(['user', 'editor', 'admin']), projectController.getProjects);

// Enterprise Chunked Upload Routes
apiRouter.post('/uploads/init', authMiddleware, uploadController.initUpload);
apiRouter.post('/uploads/chunk', authMiddleware, uploadController.uploadChunk);
apiRouter.get('/uploads/status/:uploadId', authMiddleware, uploadController.getUploadStatus);
apiRouter.post('/uploads/complete', authMiddleware, uploadController.completeUpload);
apiRouter.get('/uploads/files', authMiddleware, uploadController.getUserFiles);

// AI Requirement Analyzer Routes
apiRouter.post('/requirements/analyze', authMiddleware, requirementController.analyzeRequirements);
apiRouter.get('/requirements/specs', authMiddleware, requirementController.getUserSpecs);
apiRouter.get('/requirements/specs/:id', authMiddleware, requirementController.getSpecById);
apiRouter.patch('/requirements/specs/:specId/flags/:flagId', authMiddleware, requirementController.updateAmbiguityFlag);
apiRouter.put('/requirements/specs/:id', authMiddleware, requirementController.updateSpecOutput);

// Clip Planning Engine Routes
apiRouter.post('/clip-planner/analyze', authMiddleware, clipPlannerController.analyzeAndPlanClips);
apiRouter.get('/clip-planner/plans', authMiddleware, clipPlannerController.getUserPlans);
apiRouter.get('/clip-planner/plans/:id', authMiddleware, clipPlannerController.getPlanById);
apiRouter.post('/clip-planner/plans/:id/rescore', authMiddleware, clipPlannerController.rescorePlans);

// Complete Processing Pipeline Engine Routes
apiRouter.post('/pipeline/jobs', authMiddleware, pipelineController.createJob);
apiRouter.get('/pipeline/jobs', authMiddleware, pipelineController.getUserJobs);
apiRouter.get('/pipeline/jobs/:id', authMiddleware, pipelineController.getJobById);
apiRouter.post('/pipeline/jobs/:id/run', authMiddleware, pipelineController.runJob);
apiRouter.post('/pipeline/jobs/:id/retry', authMiddleware, pipelineController.retryStage);

// Professional Clip Reviewer AI Routes
apiRouter.post('/clip-review/ai-regenerate', authMiddleware, clipReviewController.regenerateSubtitles);


// Protected data endpoints for frontend status cards
apiRouter.get('/protected/user-data', authMiddleware, requireRole(['user', 'editor', 'admin']), (req: any, res) => {
  res.json({
    success: true,
    data: {
      clipsQuota: 50,
      activeProjects: 3,
      user: req.user
    }
  });
});

apiRouter.get('/protected/editor-data', authMiddleware, requireRole(['editor', 'admin']), (req: any, res) => {
  res.json({
    success: true,
    data: {
      aiVideoModels: ['Gemini 2.5 Flash', 'Gemini 2.5 Pro'],
      activeProcessingQueue: 2,
      user: req.user
    }
  });
});

apiRouter.get('/protected/admin-data', authMiddleware, requireRole(['admin']), (req: any, res) => {
  res.json({
    success: true,
    systemMetrics: {
      totalUsers: 1420,
      monthlyActiveUsers: 890,
      databaseStatus: 'HEALTHY',
      rateLimitsTriggered24h: 4,
      user: req.user
    }
  });
});

export { apiRouter };
