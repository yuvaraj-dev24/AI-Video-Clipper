import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { PipelineEngineService } from '../services/pipelineEngineService';
import { RequestValidator } from '../validators';
import { PipelineStageType } from '../repositories/interfaces';

export class PipelineController {
  constructor(private pipelineEngineService: PipelineEngineService) {}

  public createJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const title = req.body.title ? RequestValidator.validateString(req.body.title, 'title', { required: false }) : 'New Video Processing Job';
      const sourceVideoUrl = req.body.sourceVideoUrl ? String(req.body.sourceVideoUrl) : undefined;

      const job = await this.pipelineEngineService.createPipelineJob({
        userId,
        title,
        sourceVideoUrl
      });

      res.status(201).json({
        success: true,
        data: job,
        message: 'Pipeline Job created and queued successfully.'
      });
    } catch (err) {
      next(err);
    }
  };

  public getUserJobs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const jobs = await this.pipelineEngineService.getUserJobs(userId);

      res.status(200).json({
        success: true,
        data: jobs
      });
    } catch (err) {
      next(err);
    }
  };

  public getJobById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = RequestValidator.validateString(req.params.id, 'id');
      const job = await this.pipelineEngineService.getJobById(id);

      res.status(200).json({
        success: true,
        data: job
      });
    } catch (err) {
      next(err);
    }
  };

  public runJob = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = RequestValidator.validateString(req.params.id, 'id');
      const simulateFailStage = req.body.simulateFailStage as PipelineStageType | undefined;

      const updatedJob = await this.pipelineEngineService.runFullPipeline(id, simulateFailStage);

      res.status(200).json({
        success: true,
        data: updatedJob,
        message: 'Pipeline execution batch triggered.'
      });
    } catch (err) {
      next(err);
    }
  };

  public retryStage = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = RequestValidator.validateString(req.params.id, 'id');
      const stage = RequestValidator.validateString(req.body.stage, 'stage') as PipelineStageType;

      const updatedJob = await this.pipelineEngineService.retryJobStage(id, stage);

      res.status(200).json({
        success: true,
        data: updatedJob,
        message: `Retried stage '${stage}' for pipeline job.`
      });
    } catch (err) {
      next(err);
    }
  };
}
