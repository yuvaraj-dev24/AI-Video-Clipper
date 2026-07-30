import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/projectService';
import { ClipService } from '../services/clipService';
import { RequestValidator } from '../validators';

interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email: string;
    role: 'admin' | 'editor' | 'user';
  };
}

export class ProjectController {
  constructor(
    private projectService: ProjectService,
    private clipService: ClipService
  ) {}

  public createProject = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sourceVideoUrl = RequestValidator.validateUrl(req.body.sourceVideoUrl, 'sourceVideoUrl');
      const googleDocsUrl = req.body.googleDocsUrl ? RequestValidator.validateUrl(req.body.googleDocsUrl, 'googleDocsUrl', false) : undefined;
      const aspectRatio = req.body.aspectRatio 
        ? RequestValidator.validateEnum(req.body.aspectRatio, ['9:16', '16:9', '1:1'] as const, 'aspectRatio')
        : '9:16';
      const title = req.body.title ? RequestValidator.validateString(req.body.title, 'title', { required: false }) : 'Untitled Video Project';

      const userId = req.user?.uid || 'usr_anonymous';

      const project = await this.projectService.createProject({
        userId,
        title,
        sourceVideoUrl,
        googleDocsUrl,
        aspectRatio
      });

      // Automatically generate clip variations
      const clips = await this.clipService.generateClipsForProject(project.id);

      res.status(201).json({
        success: true,
        data: {
          project,
          clips
        },
        message: 'Project created and AI clips generated successfully.'
      });
    } catch (err) {
      next(err);
    }
  };

  public getProjects = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const projects = await this.projectService.getUserProjects(userId);
      res.json({ success: true, data: projects });
    } catch (err) {
      next(err);
    }
  };
}
