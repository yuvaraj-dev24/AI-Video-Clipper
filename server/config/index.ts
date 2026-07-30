export interface AppConfig {
  env: string;
  port: number;
  appName: string;
  appUrl: string;
  geminiApiKey?: string;
  sessionSecret: string;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

export const config: AppConfig = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  appName: 'AI Video Clipper Platform',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  geminiApiKey: process.env.GEMINI_API_KEY,
  sessionSecret: process.env.SESSION_SECRET || 'default-session-secret-change-in-prod',
  rateLimitWindowMs: 60 * 1000, // 1 minute
  rateLimitMaxRequests: 60, // 60 requests / minute
};
