import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';

export const EmailVerificationBanner: React.FC = () => {
  const { user, sendVerificationEmail, isDemoMode } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  if (!user || user.emailVerified || isDemoMode) {
    return null;
  }

  const handleResend = async () => {
    if (cooldown > 0) return;
    setSending(true);
    try {
      await sendVerificationEmail();
      setSent(true);
      setCooldown(60); // 60 seconds rate limiting cooldown
      const interval = setInterval(() => {
        setCooldown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-amber-950/70 border-b border-amber-800/60 px-4 py-2.5 text-amber-200 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Your email <strong className="text-white">{user.email}</strong> is unverified. Please verify your account to access all feature capabilities.
          </span>
        </div>

        <div className="flex items-center gap-2">
          {sent ? (
            <span className="flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800/60">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Link Sent! Check Inbox
            </span>
          ) : (
            <button
              onClick={handleResend}
              disabled={sending || cooldown > 0}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-800/50 text-slate-950 font-bold rounded-lg text-xs transition-all flex items-center gap-1.5 shadow-sm"
            >
              {sending ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Sending...
                </>
              ) : cooldown > 0 ? (
                `Resend in ${cooldown}s`
              ) : (
                <>
                  <Mail className="w-3 h-3" />
                  Resend Verification Link
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
