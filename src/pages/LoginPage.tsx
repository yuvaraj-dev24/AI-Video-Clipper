import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Loader2, LogIn, Sparkles, ShieldCheck, Video, User } from 'lucide-react';

interface LoginPageProps {
  onNavigateToRegister: () => void;
  onNavigateToForgotPassword: () => void;
  onSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateToRegister,
  onNavigateToForgotPassword,
  onSuccess
}) => {
  const { signInWithEmail, signInWithGoogle, error, clearError, loading, switchRole } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!email || !password) return;

    setIsSubmitting(true);
    try {
      await signInWithEmail(email, password);
      onSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    clearError();
    try {
      await signInWithGoogle();
      onSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  // One-click demo login helper
  const handleQuickDemo = async (demoRole: 'admin' | 'editor' | 'user') => {
    clearError();
    const demoEmail = `${demoRole}@aiclipper.io`;
    const demoPass = 'Password123!';
    try {
      await signInWithEmail(demoEmail, demoPass);
      switchRole(demoRole);
      onSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        
        {/* Glow Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-950/80 border border-indigo-800/80 rounded-2xl flex items-center justify-center mx-auto mb-3 text-indigo-400 shadow-inner">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
          <p className="text-slate-400 text-xs mt-1">Sign in to your AI Video Clipper account</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-950/80 border border-red-800/80 rounded-xl text-red-200 text-xs flex items-start justify-between gap-2 animate-in fade-in">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-400 hover:text-white font-bold">✕</button>
          </div>
        )}

        {/* Quick Demo Shortcuts */}
        <div className="mb-6 p-3 bg-slate-950/60 border border-slate-800 rounded-2xl">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            Quick Demo 1-Click Login
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickDemo('admin')}
              className="py-1.5 px-2 bg-purple-950/70 hover:bg-purple-900/80 border border-purple-800/60 rounded-xl text-[11px] font-semibold text-purple-300 flex items-center justify-center gap-1 transition-all"
            >
              <ShieldCheck className="w-3 h-3 text-purple-400" />
              Admin
            </button>

            <button
              onClick={() => handleQuickDemo('editor')}
              className="py-1.5 px-2 bg-blue-950/70 hover:bg-blue-900/80 border border-blue-800/60 rounded-xl text-[11px] font-semibold text-blue-300 flex items-center justify-center gap-1 transition-all"
            >
              <Video className="w-3 h-3 text-blue-400" />
              Editor
            </button>

            <button
              onClick={() => handleQuickDemo('user')}
              className="py-1.5 px-2 bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-800/60 rounded-xl text-[11px] font-semibold text-emerald-300 flex items-center justify-center gap-1 transition-all"
            >
              <User className="w-3 h-3 text-emerald-400" />
              User
            </button>
          </div>
        </div>

        {/* Google Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading || isSubmitting}
          className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-750 text-white font-semibold rounded-xl text-xs border border-slate-700 transition-all flex items-center justify-center gap-3 mb-5 hover:border-slate-600 shadow-sm disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"/>
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
            <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.5s.7 2.8 1.9 5.2l3.7-2.9z"/>
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"/>
          </svg>
          Continue with Google
        </button>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <span className="relative bg-slate-900 px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Or with email
          </span>
        </div>

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">Password</label>
              <button
                type="button"
                onClick={onNavigateToForgotPassword}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In to Account"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          Don't have an account yet?{" "}
          <button
            onClick={onNavigateToRegister}
            className="text-indigo-400 hover:text-indigo-300 font-bold underline"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
};
