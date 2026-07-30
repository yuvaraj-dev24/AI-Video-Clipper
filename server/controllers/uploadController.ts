import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { UploadService } from '../services/uploadService';
import { RequestValidator } from '../validators';

export class UploadController {
  constructor(private uploadService: UploadService) {}

  public initUpload = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const originalName = RequestValidator.validateString(req.body.originalName, 'originalName');
      const mimeType = RequestValidator.validateString(req.body.mimeType, 'mimeType');
      const fileHash = RequestValidator.validateString(req.body.fileHash, 'fileHash');
      const sizeBytes = Number(req.body.sizeBytes);
      if (isNaN(sizeBytes) || sizeBytes <= 0) {
        throw new Error('Invalid sizeBytes provided.');
      }

      const googleDocUrl = req.body.googleDocUrl 
        ? RequestValidator.validateUrl(req.body.googleDocUrl, 'googleDocUrl', false) 
        : undefined;

      const userId = req.user?.uid || 'usr_anonymous';

      const result = await this.uploadService.initUpload({
        userId,
        originalName,
        mimeType,
        sizeBytes,
        fileHash,
        chunkSize: req.body.chunkSize ? Number(req.body.chunkSize) : undefined,
        googleDocUrl
      });

      res.status(200).json({
        success: true,
        data: result,
        message: result.isDuplicate ? 'Duplicate file detected via SHA-256 hash match.' : 'Upload session initialized.'
      });
    } catch (err) {
      next(err);
    }
  };

  public uploadChunk = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uploadId = RequestValidator.validateString(req.body.uploadId, 'uploadId');
      const chunkIndex = Number(req.body.chunkIndex);
      const chunkDataBuffer = RequestValidator.validateString(req.body.chunkDataBuffer, 'chunkDataBuffer');

      const result = await this.uploadService.uploadChunk(uploadId, chunkIndex, chunkDataBuffer);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (err) {
      next(err);
    }
  };

  public getUploadStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uploadId = RequestValidator.validateString(req.params.uploadId, 'uploadId');
      const result = await this.uploadService.getUploadStatus(uploadId);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (err) {
      next(err);
    }
  };

  public completeUpload = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const uploadId = RequestValidator.validateString(req.body.uploadId, 'uploadId');
      const completedFile = await this.uploadService.completeUpload(uploadId);

      res.status(200).json({
        success: true,
        data: completedFile,
        message: 'Upload completed, verified clean via virus scan, and organized.'
      });
    } catch (err) {
      next(err);
    }
  };

  public getUserFiles = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.uid || 'usr_anonymous';
      const files = await this.uploadService.getUserFiles(userId);

      res.status(200).json({
        success: true,
        data: files
      });
    } catch (err) {
      next(err);
    }
  };
}
