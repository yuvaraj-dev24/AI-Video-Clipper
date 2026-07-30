import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';
import { logger } from '../logger';

export const errorHandlerMiddleware = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = req.headers['x-request-id'] as string || 'req_local';

  if (err instanceof AppError) {
    logger.warn(`Handled Exception: [${err.errorCode}] ${err.message}`, 'ErrorHandler', { details: err.details }, requestId);
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.errorCode,
        message: err.message,
        details: err.details || null
      }
    });
  }

  // Unhandled error
  logger.error('Unhandled System Exception', err, 'ErrorHandler', { url: req.url, method: req.method }, requestId);

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected server error occurred.'
    }
  });
};
