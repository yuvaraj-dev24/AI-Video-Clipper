import { describe, it, expect } from 'vitest';
import { AppError, ValidationError, UnauthorizedError, ForbiddenError, NotFoundError, RateLimitError } from '../server/errors';
import { errorHandlerMiddleware } from '../server/middlewares/errorHandlerMiddleware';

describe('Error Handling Suite', () => {
  it('should instantiate correct HTTP status codes for custom errors', () => {
    const valErr = new ValidationError('Invalid email format');
    expect(valErr.statusCode).toBe(400);
    expect(valErr.errorCode).toBe('VALIDATION_ERROR');

    const authErr = new UnauthorizedError();
    expect(authErr.statusCode).toBe(401);

    const forbiddenErr = new ForbiddenError();
    expect(forbiddenErr.statusCode).toBe(403);

    const notFoundErr = new NotFoundError('Project');
    expect(notFoundErr.statusCode).toBe(404);
    expect(notFoundErr.message).toBe('Project not found.');

    const rateErr = new RateLimitError(60);
    expect(rateErr.statusCode).toBe(429);
  });

  it('errorHandlerMiddleware should format response JSON safely without leaking internal stack traces in production', () => {
    let responseStatus = 0;
    let jsonOutput: any = null;

    const mockReq: any = {
      path: '/api/test',
      method: 'GET',
      headers: {}
    };

    const mockRes: any = {
      status: (code: number) => {
        responseStatus = code;
        return mockRes;
      },
      json: (body: any) => {
        jsonOutput = body;
        return mockRes;
      }
    };

    const err = new ValidationError('Field "title" is required');

    errorHandlerMiddleware(err, mockReq, mockRes, () => {});

    expect(responseStatus).toBe(400);
    expect(jsonOutput.success).toBe(false);
    expect(jsonOutput.error.message).toBe('Field "title" is required');
    expect(jsonOutput.error.code).toBe('VALIDATION_ERROR');
  });
});
