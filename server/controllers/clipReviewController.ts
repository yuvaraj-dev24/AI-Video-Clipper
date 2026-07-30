import { Request, Response, NextFunction } from 'express';
import { ClipReviewService } from '../services/clipReviewService';
import { logger } from '../logger';

export class ClipReviewController {
  constructor(private clipReviewService: ClipReviewService) {}

  public regenerateSubtitles = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { subtitles, mode, targetLanguage, toneStyle } = req.body;

      if (!Array.isArray(subtitles) || subtitles.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Subtitles array is required and must not be empty.'
        });
      }

      const result = await this.clipReviewService.regenerateSubtitles({
        subtitles,
        mode: mode || 'fix_grammar',
        targetLanguage,
        toneStyle
      });

      logger.info(`AI Subtitle Regenerate completed: ${result.subtitles.length} lines processed (${mode})`, 'ClipReviewController');

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  };
}
