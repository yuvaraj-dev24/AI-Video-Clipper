import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { RequirementAnalyzerService } from '../services/requirementAnalyzerService';
import { RequestValidator } from '../validators';

export class RequirementController {
  constructor(private requirementAnalyzerService: RequirementAnalyzerService) {}

  public analyzeRequirements = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const title = req.body.title ? RequestValidator.validateString(req.body.title, 'title', { required: false }) : undefined;
      const manualNotes = req.body.manualNotes ? String(req.body.manualNotes) : undefined;
      const googleDocUrl = req.body.googleDocUrl ? String(req.body.googleDocUrl) : undefined;
      const googleDocText = req.body.googleDocText ? String(req.body.googleDocText) : undefined;
      const pdfText = req.body.pdfText ? String(req.body.pdfText) : undefined;
      const attachedFileNames = Array.isArray(req.body.attachedFileNames) ? req.body.attachedFileNames : [];
      const screenshotBase64s = Array.isArray(req.body.screenshotBase64s) ? req.body.screenshotBase64s : [];

      const result = await this.requirementAnalyzerService.analyzeRequirements({
        userId,
        title,
        manualNotes,
        googleDocUrl,
        googleDocText,
        pdfText,
        attachedFileNames,
        screenshotBase64s
      });

      res.status(200).json({
        success: true,
        data: result,
        message: 'Requirement analysis completed. Structured JSON specification & ambiguity flags generated.'
      });
    } catch (err) {
      next(err);
    }
  };

  public getUserSpecs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const specs = await this.requirementAnalyzerService.getUserSpecs(userId);

      res.status(200).json({
        success: true,
        data: specs
      });
    } catch (err) {
      next(err);
    }
  };

  public getSpecById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = RequestValidator.validateString(req.params.id, 'id');
      const spec = await this.requirementAnalyzerService.getSpecById(id);

      res.status(200).json({
        success: true,
        data: spec
      });
    } catch (err) {
      next(err);
    }
  };

  public updateAmbiguityFlag = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const specId = RequestValidator.validateString(req.params.specId, 'specId');
      const flagId = RequestValidator.validateString(req.params.flagId, 'flagId');
      const status = req.body.status === 'dismissed' ? 'dismissed' : 'resolved';
      const resolvedValue = req.body.resolvedValue ? String(req.body.resolvedValue) : undefined;

      const updated = await this.requirementAnalyzerService.updateAmbiguityFlag(
        specId,
        flagId,
        status,
        resolvedValue
      );

      res.status(200).json({
        success: true,
        data: updated,
        message: `Ambiguity flag ${flagId} marked as ${status}.`
      });
    } catch (err) {
      next(err);
    }
  };

  public updateSpecOutput = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const specId = RequestValidator.validateString(req.params.id, 'id');
      const outputSpec = req.body.outputSpec;
      if (!outputSpec || typeof outputSpec !== 'object') {
        throw new Error('Valid outputSpec object is required.');
      }

      const updated = await this.requirementAnalyzerService.updateSpecOutput(specId, outputSpec);

      res.status(200).json({
        success: true,
        data: updated,
        message: 'Specification JSON updated successfully.'
      });
    } catch (err) {
      next(err);
    }
  };
}
