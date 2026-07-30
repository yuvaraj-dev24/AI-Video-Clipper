import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/auth';
import { 
  Scissors, 
  ShieldCheck, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Video, 
  Settings, 
  AlertCircle,
  ChevronDown,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout, switchRole, isDemoMode } = useAuth();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-purple-950/80 text-purple-300 border-purple-800/80';
      case 'editor': return 'bg-blue-950/80 text-blue-300 border-blue-800/80';
      default: return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80';
    }
  };

  return (
    <nav className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white tracking-tight">AI Video Clipper</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/60 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  Enterprise
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">AI-Powered Short Clip Engine</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'projects'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Projects
            </button>

            <button
              onClick={() => setActiveTab('generate')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'generate'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Generate Clips
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'settings'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </button>
          </div>

          {/* User Controls & Role Switcher */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Role Switcher Button */}
                <div className="relative">
                  <button
                    onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all ${getRoleBadgeColor(user.role)}`}
                    title="Click to switch roles for testing RBAC"
                  >
                    <span className="uppercase tracking-wider font-bold text-[10px]">{user.role}</span>
                    <ChevronDown className="w-3 h-3 opacity-70" />
                  </button>

                  {showRoleDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
                        <span>Switch Role (RBAC)</span>
                        <RefreshCw className="w-2.5 h-2.5 text-slate-500" />
                      </div>
                      <div className="h-px bg-slate-800 my-1" />
                      
                      <button
                        onClick={() => { switchRole('admin'); setShowRoleDropdown(false); }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors ${
                          user.role === 'admin' ? 'bg-purple-900/40 text-purple-300 font-semibold' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                          Admin
                        </span>
                        <span className="text-[9px] text-slate-500">Full Access</span>
                      </button>

                      <button
                        onClick={() => { switchRole('editor'); setShowRoleDropdown(false); }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors ${
                          user.role === 'editor' ? 'bg-blue-900/40 text-blue-300 font-semibold' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Video className="w-3.5 h-3.5 text-blue-400" />
                          Editor
                        </span>
                        <span className="text-[9px] text-slate-500">Clip Tools</span>
                      </button>

                      <button
                        onClick={() => { switchRole('user'); setShowRoleDropdown(false); }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors ${
                          user.role === 'user' ? 'bg-emerald-900/40 text-emerald-300 font-semibold' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-emerald-400" />
                          Standard User
                        </span>
                        <span className="text-[9px] text-slate-500">Basic View</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Profile Avatar / Menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-800/80 transition-colors"
                  >
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || 'Avatar'} className="w-8 h-8 rounded-lg object-cover ring-2 ring-slate-700" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-indigo-900/80 border border-indigo-700/60 text-indigo-200 font-semibold text-sm flex items-center justify-center">
                        {(user.displayName || user.email || 'U')[0].toUpperCase()}
                      </div>
                    )}
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-3 z-50">
                      <div className="px-2 py-1.5 mb-2">
                        <p className="text-sm font-bold text-white truncate">{user.displayName || 'User'}</p>
                        <p className="text-xs text-slate-400 truncate">{user.email}</p>
                        
                        <div className="mt-2 flex items-center gap-1.5">
                          {user.emailVerified ? (
                            <span className="text-[10px] font-medium text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/60 flex items-center gap-1">
                              ✓ Verified Email
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800/60 flex items-center gap-1">
                              <AlertCircle className="w-2.5 h-2.5" />
                              Unverified Email
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="h-px bg-slate-800 my-1" />

                      <button
                        onClick={() => { setActiveTab('profile'); setShowProfileMenu(false); }}
                        className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-indigo-400" />
                        Account & Security
                      </button>

                      <button
                        onClick={() => { logout(); setShowProfileMenu(false); }}
                        className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-red-400 hover:bg-red-950/40 flex items-center gap-2.5 transition-colors mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={() => setActiveTab('login')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-all shadow-md shadow-indigo-600/20"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
