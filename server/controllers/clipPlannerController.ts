import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { ClipPlannerService } from '../services/clipPlannerService';
import { RequestValidator } from '../validators';

export class ClipPlannerController {
  constructor(private clipPlannerService: ClipPlannerService) {}

  public analyzeAndPlanClips = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const videoTitle = req.body.videoTitle ? RequestValidator.validateString(req.body.videoTitle, 'videoTitle', { required: false }) : undefined;
      const videoUrl = req.body.videoUrl ? String(req.body.videoUrl) : undefined;
      const rawTranscriptText = req.body.rawTranscriptText ? String(req.body.rawTranscriptText) : undefined;
      const metricWeights = req.body.metricWeights && typeof req.body.metricWeights === 'object' ? req.body.metricWeights : undefined;

      const result = await this.clipPlannerService.analyzeVideoAndPlanClips({
        userId,
        videoTitle: videoTitle || 'Imported Video Session',
        videoUrl,
        rawTranscriptText,
        metricWeights
      });

      res.status(200).json({
        success: true,
        data: result,
        message: 'Pre-editing detection completed & Top 5 scored clip candidate plans generated.'
      });
    } catch (err) {
      next(err);
    }
  };

  public getUserPlans = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const plans = await this.clipPlannerService.getUserPlans(userId);

      res.status(200).json({
        success: true,
        data: plans
      });
    } catch (err) {
      next(err);
    }
  };

  public getPlanById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = RequestValidator.validateString(req.params.id, 'id');
      const plan = await this.clipPlannerService.getPlanById(id);

      res.status(200).json({
        success: true,
        data: plan
      });
    } catch (err) {
      next(err);
    }
  };

  public rescorePlans = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = RequestValidator.validateString(req.params.id, 'id');
      const metricWeights = req.body.metricWeights;
      if (!metricWeights || typeof metricWeights !== 'object') {
        throw new Error('Valid metricWeights object is required.');
      }

      const updated = await this.clipPlannerService.rescorePlansWithWeights(id, metricWeights);

      res.status(200).json({
        success: true,
        data: updated,
        message: 'Clip candidates rescored with updated quality metric weights.'
      });
    } catch (err) {
      next(err);
    }
  };
}
