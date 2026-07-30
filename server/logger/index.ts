type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

export interface LogPayload {
  message: string;
  level?: LogLevel;
  requestId?: string;
  context?: string;
  data?: Record<string, any>;
  error?: Error | unknown;
}

export class LoggerService {
  private formatLog(payload: LogPayload): string {
    const timestamp = new Date().toISOString();
    const level = payload.level || 'INFO';
    const reqId = payload.requestId ? `[ReqID: ${payload.requestId}]` : '';
    const ctx = payload.context ? `[${payload.context}]` : '';

    return JSON.stringify({
      timestamp,
      level,
      requestId: payload.requestId || null,
      context: payload.context || 'App',
      message: payload.message,
      data: payload.data || null,
      stack: payload.error instanceof Error ? payload.error.stack : null,
    });
  }

  public info(message: string, context?: string, data?: Record<string, any>, requestId?: string): void {
    console.log(this.formatLog({ message, level: 'INFO', context, data, requestId }));
  }

  public warn(message: string, context?: string, data?: Record<string, any>, requestId?: string): void {
    console.warn(this.formatLog({ message, level: 'WARN', context, data, requestId }));
  }

  public error(message: string, error?: Error | unknown, context?: string, data?: Record<string, any>, requestId?: string): void {
    console.error(this.formatLog({ message, level: 'ERROR', error, context, data, requestId }));
  }

  public debug(message: string, context?: string, data?: Record<string, any>, requestId?: string): void {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(this.formatLog({ message, level: 'DEBUG', context, data, requestId }));
    }
  }
}

export const logger = new LoggerService();
