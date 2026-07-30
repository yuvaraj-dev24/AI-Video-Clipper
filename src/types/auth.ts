export type UserRole = 'admin' | 'editor' | 'user';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string;
  mfaEnabled?: boolean;
  disabled?: boolean;
}

export interface AuthState {
  user: UserProfile | null;
  firebaseUser: any | null; // Raw Firebase User
  token: string | null;
  loading: boolean;
  error: string | null;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  action: 'LOGIN' | 'LOGOUT' | 'REGISTER' | 'ROLE_CHANGE' | 'PASSWORD_RESET' | 'EMAIL_VERIFICATION_SENT' | 'RATE_LIMIT_EXCEEDED';
  details: string;
  ipAddress?: string;
}

export interface RateLimitStatus {
  ip: string;
  requestsRemaining: number;
  totalLimit: number;
  resetInSeconds: number;
}
