import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/auth';
import { ShieldAlert, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
  requireVerifiedEmail?: boolean;
  onNavigateToLogin?: () => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requireVerifiedEmail = false,
  onNavigateToLogin
}) => {
  const { user, loading, sendVerificationEmail, isDemoMode } = useAuth();
  const [sendingVerification, setSendingVerification] = React.useState(false);
  const [verificationSent, setVerificationSent] = React.useState(false);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-4" />
        <p className="text-sm font-medium tracking-wide">Authenticating session security...</p>
      </div>
    );
  }

  // Case 1: Unauthenticated user
  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-14 h-14 bg-indigo-950/80 border border-indigo-800/60 rounded-2xl flex items-center justify-center mx-auto mb-5 text-indigo-400 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Authentication Required</h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            You must be signed in to access this secure area. Please log in with your email or Google account to continue.
          </p>
          <button
            onClick={onNavigateToLogin}
            className="w-full py-3 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 group"
          >
            Go to Login
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  // Case 2: Unverified email requirement
  if (requireVerifiedEmail && !user.emailVerified && !isDemoMode) {
    const handleResend = async () => {
      setSendingVerification(true);
      try {
        await sendVerificationEmail();
        setVerificationSent(true);
      } catch (e) {
        console.error(e);
      } finally {
        setSendingVerification(false);
      }
    };

    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-amber-900/40 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-14 h-14 bg-amber-950/80 border border-amber-800/60 rounded-2xl flex items-center justify-center mx-auto mb-5 text-amber-400 shadow-inner">
            <Mail className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Email Verification Required</h2>
          <p className="text-slate-300 text-sm mb-6 leading-relaxed">
            Your account <span className="text-indigo-400 font-semibold">{user.email}</span> requires email verification to perform this operation.
          </p>
          
          {verificationSent ? (
            <div className="p-4 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-sm font-medium mb-4">
              ✓ Verification link sent! Please check your inbox and click the link to confirm.
            </div>
          ) : (
            <button
              onClick={handleResend}
              disabled={sendingVerification}
              className="w-full py-3 px-5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {sendingVerification ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending Link...
                </>
              ) : (
                "Resend Verification Link"
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Case 3: Role check
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!allowedRoles.includes(user.role)) {
      return (
        <div className="min-h-[70vh] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-red-900/40 rounded-2xl p-8 text-center shadow-2xl">
            <div className="w-14 h-14 bg-red-950/80 border border-red-800/60 rounded-2xl flex items-center justify-center mx-auto mb-5 text-red-400 shadow-inner">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Access Denied (403)</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Your account current role (<span className="text-red-400 font-bold uppercase">{user.role}</span>) does not have sufficient privileges to access this area. Required role: <span className="text-emerald-400 font-bold uppercase">{allowedRoles.join(' or ')}</span>.
            </p>
            <div className="p-4 bg-slate-800/80 border border-slate-700/60 rounded-xl text-xs text-slate-300">
              Tip: Use the <span className="text-indigo-400 font-medium">Role Switcher</span> in the top navigation bar to test Admin or Editor access privileges.
            </div>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};
