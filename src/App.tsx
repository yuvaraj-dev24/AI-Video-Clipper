import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { EmailVerificationBanner } from './components/EmailVerificationBanner';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratePage } from './pages/GeneratePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { UserProfilePage } from './pages/UserProfilePage';

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Unverified Email Warning Banner */}
      <EmailVerificationBanner />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <DashboardPage setActiveTab={setActiveTab} />
        )}

        {activeTab === 'projects' && (
          <ProjectsPage setActiveTab={setActiveTab} />
        )}

        {activeTab === 'generate' && (
          <GeneratePage />
        )}

        {activeTab === 'settings' && (
          <SettingsPage />
        )}

        {activeTab === 'login' && (
          <LoginPage
            onNavigateToRegister={() => setActiveTab('register')}
            onNavigateToForgotPassword={() => setActiveTab('forgot-password')}
            onSuccess={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'register' && (
          <RegisterPage
            onNavigateToLogin={() => setActiveTab('login')}
            onSuccess={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'forgot-password' && (
          <ForgotPasswordPage onNavigateToLogin={() => setActiveTab('login')} />
        )}

        {activeTab === 'admin' && (
          <ProtectedRoute requiredRole="admin" onNavigateToLogin={() => setActiveTab('login')}>
            <AdminDashboard />
          </ProtectedRoute>
        )}

        {activeTab === 'profile' && (
          <ProtectedRoute onNavigateToLogin={() => setActiveTab('login')}>
            <UserProfilePage />
          </ProtectedRoute>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 AI Video Clipper Platform. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveTab('dashboard')} className="hover:text-slate-300">Dashboard</button>
            <span>•</span>
            <button onClick={() => setActiveTab('projects')} className="hover:text-slate-300">Projects</button>
            <span>•</span>
            <button onClick={() => setActiveTab('generate')} className="hover:text-slate-300">Generate</button>
            <span>•</span>
            <button onClick={() => setActiveTab('settings')} className="hover:text-slate-300">Settings</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
