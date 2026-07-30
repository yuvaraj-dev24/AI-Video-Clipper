import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole, UserProfile } from '../types/auth';
import { 
  ShieldCheck, 
  Users, 
  Activity, 
  Lock, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertOctagon,
  Key,
  Shield,
  Layers,
  Sparkles
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user, auditLogs, switchRole, isDemoMode } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [logFilter, setLogFilter] = useState<string>('ALL');

  // Initial user list for Admin console management
  const [userList, setUserList] = useState<UserProfile[]>([
    {
      uid: user?.uid || 'usr_admin_001',
      email: user?.email || 'admin@aiclipper.io',
      displayName: user?.displayName || 'Chief Admin',
      photoURL: user?.photoURL || null,
      role: 'admin',
      emailVerified: true,
      createdAt: '2026-01-15T10:00:00Z',
      lastLoginAt: new Date().toISOString(),
      mfaEnabled: true
    },
    {
      uid: 'usr_editor_002',
      email: 'editor@aiclipper.io',
      displayName: 'Senior Video Editor',
      photoURL: null,
      role: 'editor',
      emailVerified: true,
      createdAt: '2026-02-20T14:30:00Z',
      lastLoginAt: '2026-07-28T18:22:00Z',
      mfaEnabled: false
    },
    {
      uid: 'usr_user_003',
      email: 'client.user@company.com',
      displayName: 'Standard Content Creator',
      photoURL: null,
      role: 'user',
      emailVerified: false,
      createdAt: '2026-03-01T09:12:00Z',
      lastLoginAt: '2026-07-27T11:05:00Z',
      mfaEnabled: false
    }
  ]);

  const handleRoleChange = (uid: string, newRole: UserRole) => {
    setUserList(prev => prev.map(u => {
      if (u.uid === uid) {
        return { ...u, role: newRole };
      }
      return u;
    }));
    if (uid === user?.uid) {
      switchRole(newRole);
    }
  };

  const handleToggleDisabled = (uid: string) => {
    setUserList(prev => prev.map(u => {
      if (u.uid === uid) {
        return { ...u, disabled: !u.disabled };
      }
      return u;
    }));
  };

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = logFilter === 'ALL' || log.action === logFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold text-purple-400 bg-purple-950/80 border border-purple-800/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Restricted Area
            </span>
            <span className="text-xs text-slate-400">Firebase Auth & Firestore RBAC</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin Security Console</h1>
          <p className="text-xs text-slate-400 mt-1">Manage platform roles, access credentials, audit logs, and security policies</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <p className="text-[10px] text-slate-400 font-medium">Session Status</p>
              <p className="text-xs font-bold text-white uppercase">Protected ({user?.role})</p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-400 font-semibold">Total Users</span>
            <Users className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{userList.length}</div>
          <p className="text-[11px] text-slate-400 mt-1">Registered authentication accounts</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-400 font-semibold">Role Distribution</span>
            <Shield className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <span className="text-purple-400">1 Admin</span> • 
            <span className="text-blue-400">1 Editor</span> • 
            <span className="text-emerald-400">1 User</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Granular role-based security</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-400 font-semibold">Rate Limiting Protection</span>
            <Lock className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">ACTIVE</div>
          <p className="text-[11px] text-slate-400 mt-1">50 requests/min sliding window</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-slate-400 font-semibold">Audit Logs Recorded</span>
            <Activity className="w-5 h-5 text-pink-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{auditLogs.length}</div>
          <p className="text-[11px] text-slate-400 mt-1">Persistent auth activity history</p>
        </div>
      </div>

      {/* User Management Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              User Role & Status Management
            </h2>
            <p className="text-xs text-slate-400">Update privileges, verify identities, and modify user account state</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">User Details</th>
                <th className="py-3 px-4">Firebase UID</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {userList.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center font-bold text-indigo-300">
                        {(u.displayName || u.email || 'U')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{u.displayName}</p>
                        <p className="text-[11px] text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">{u.uid}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                      className="bg-slate-950 border border-slate-700 rounded-lg text-xs font-semibold px-2 py-1 text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="admin">Admin</option>
                      <option value="editor">Editor</option>
                      <option value="user">User</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    {u.emailVerified ? (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-amber-400 font-semibold flex items-center gap-1">
                        <AlertOctagon className="w-3.5 h-3.5" /> Unverified
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {u.disabled ? (
                      <span className="px-2 py-0.5 rounded-full bg-red-950 text-red-300 border border-red-800 text-[10px] font-bold">
                        Suspended
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleToggleDisabled(u.uid)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                        u.disabled
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-red-900/60 hover:bg-red-800/80 text-red-200 border border-red-800/60'
                      }`}
                    >
                      {u.disabled ? "Activate" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Audit Logs Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-pink-400" />
              Authentication Security Audit Log
            </h2>
            <p className="text-xs text-slate-400">Real-time recording of login events, role switches, and password operations</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search logs..."
                className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Actions</option>
              <option value="LOGIN">Login</option>
              <option value="LOGOUT">Logout</option>
              <option value="REGISTER">Register</option>
              <option value="ROLE_CHANGE">Role Change</option>
              <option value="PASSWORD_RESET">Password Reset</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {filteredLogs.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-8">No security logs matching search query</p>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    log.action === 'LOGIN' ? 'bg-indigo-950 text-indigo-300 border border-indigo-800' :
                    log.action === 'ROLE_CHANGE' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                    log.action === 'REGISTER' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    {log.action}
                  </span>
                  <div>
                    <p className="text-white font-medium">{log.details}</p>
                    <p className="text-[11px] text-slate-500">User: {log.userEmail} ({log.userId})</p>
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-500 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
