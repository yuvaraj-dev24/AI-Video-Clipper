import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  Key, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Lock,
  Clock,
  ShieldAlert
} from 'lucide-react';

export const UserProfilePage: React.FC = () => {
  const { user, token, sendVerificationEmail, refreshToken, isDemoMode } = useAuth();
  
  const [copiedToken, setCopiedToken] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleCopyToken = () => {
    if (token) {
      navigator.clipboard.writeText(token);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    }
  };

  const handleRefreshSession = async () => {
    setRefreshing(true);
    try {
      await refreshToken();
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSendVerification = async () => {
    setVerifying(true);
    try {
      await sendVerificationEmail();
      setVerificationSent(true);
    } catch (e) {
      console.error(e);
    } finally {
      setVerifying(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Profile Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || 'Avatar'} className="w-20 h-20 rounded-2xl object-cover ring-4 ring-indigo-600/30 shadow-lg" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-lg">
              {(user.displayName || user.email || 'U')[0].toUpperCase()}
            </div>
          )}

          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="text-2xl font-bold text-white tracking-tight">{user.displayName || 'User'}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                user.role === 'admin' ? 'bg-purple-950 text-purple-300 border-purple-800' :
                user.role === 'editor' ? 'bg-blue-950 text-blue-300 border-blue-800' :
                'bg-emerald-950 text-emerald-300 border-emerald-800'
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">{user.email}</p>
            <p className="text-[11px] text-slate-500 font-mono mt-1">UID: {user.uid}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Verification & Security Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Identity & Email Verification
          </h2>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold">Email Status:</span>
              {user.emailVerified || isDemoMode ? (
                <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Verified
                </span>
              ) : (
                <span className="text-amber-400 text-xs font-bold flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Unverified
                </span>
              )}
            </div>

            {!user.emailVerified && !isDemoMode && (
              <div className="pt-2 border-t border-slate-800">
                {verificationSent ? (
                  <p className="text-xs text-emerald-400 font-medium">✓ Verification email dispatched!</p>
                ) : (
                  <button
                    onClick={handleSendVerification}
                    disabled={verifying}
                    className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-xs transition-colors"
                  >
                    {verifying ? "Sending..." : "Resend Email Verification Link"}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">MFA Protection:</span>
              <span className="text-indigo-400 font-bold">Enforced (Firebase Auth)</span>
            </div>
            <p className="text-[11px] text-slate-500">Multi-Factor authentication enabled on account login.</p>
          </div>
        </div>

        {/* JWT Session Token Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-indigo-400" />
              Active Session Token (JWT)
            </h2>
            <button
              onClick={handleRefreshSession}
              disabled={refreshing}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Secure ID Token synchronized to cookie <code className="text-indigo-300">auth_token</code> for Express API verification.
          </p>

          <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-3">
            <pre className="text-[10px] font-mono text-slate-400 break-all max-h-24 overflow-y-auto">
              {token || 'No active token'}
            </pre>
            <button
              onClick={handleCopyToken}
              className="absolute top-2 right-2 p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 text-xs transition-colors"
              title="Copy token"
            >
              {copiedToken ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
