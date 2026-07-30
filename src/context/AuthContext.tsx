import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  onIdTokenChanged,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { UserProfile, UserRole, AuditLogEntry } from '../types/auth';

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string, role?: UserRole) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (newRole: UserRole) => void;
  auditLogs: AuditLogEntry[];
  clearError: () => void;
  refreshToken: () => Promise<string | null>;
  isDemoMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_MOCK_USER = 'ai_clipper_mock_user';
const LOCAL_STORAGE_AUDIT_LOGS = 'ai_clipper_audit_logs';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_AUDIT_LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const addAuditLog = (action: AuditLogEntry['action'], details: string, userEmail?: string, userId?: string) => {
    const entry: AuditLogEntry = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toISOString(),
      userId: userId || user?.uid || 'anonymous',
      userEmail: userEmail || user?.email || 'unauthenticated',
      action,
      details,
    };
    setAuditLogs(prev => {
      const updated = [entry, ...prev].slice(0, 100); // Keep last 100 logs
      try {
        localStorage.setItem(LOCAL_STORAGE_AUDIT_LOGS, JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to save audit log", e);
      }
      return updated;
    });
  };

  // Helper to set session cookie for Express backend protection
  const setAuthCookie = (idToken: string | null) => {
    if (idToken) {
      document.cookie = `auth_token=${idToken}; path=/; SameSite=Lax; max-age=86400`;
    } else {
      document.cookie = `auth_token=; path=/; max-age=0`;
    }
  };

  // Sync state when Firebase auth status changes
  useEffect(() => {
    if (!isFirebaseConfigured) {
      // In demo mode without actual Firebase credentials populated in ENV,
      // load mock session from LocalStorage so testing and development is fully interactive!
      try {
        const saved = localStorage.getItem(LOCAL_STORAGE_MOCK_USER);
        if (saved) {
          const mockProfile: UserProfile = JSON.parse(saved);
          setUser(mockProfile);
          const fakeToken = `demo_jwt_token_${mockProfile.uid}_${mockProfile.role}`;
          setToken(fakeToken);
          setAuthCookie(fakeToken);
        } else {
          // Initialize default Admin user for seamless review
          const defaultAdmin: UserProfile = {
            uid: 'usr_admin_001',
            email: 'admin@aiclipper.io',
            displayName: 'Chief Architect Admin',
            photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
            role: 'admin',
            emailVerified: true,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
            mfaEnabled: true,
          };
          setUser(defaultAdmin);
          localStorage.setItem(LOCAL_STORAGE_MOCK_USER, JSON.stringify(defaultAdmin));
          const fakeToken = `demo_jwt_token_${defaultAdmin.uid}_admin`;
          setToken(fakeToken);
          setAuthCookie(fakeToken);
        }
      } catch (err) {
        console.error("Error loading mock user state:", err);
      } finally {
        setLoading(false);
      }
      return;
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          // Fetch user document from Firestore
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          let userProfile: UserProfile;

          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            userProfile = {
              uid: fbUser.uid,
              email: fbUser.email,
              displayName: fbUser.displayName || data.displayName || 'User',
              photoURL: fbUser.photoURL || data.photoURL || null,
              role: data.role || 'user',
              emailVerified: fbUser.emailVerified,
              createdAt: data.createdAt || new Date().toISOString(),
              lastLoginAt: new Date().toISOString(),
              mfaEnabled: data.mfaEnabled || false,
              disabled: data.disabled || false,
            };

            // Update last login timestamp in Firestore
            await updateDoc(userDocRef, {
              lastLoginAt: serverTimestamp(),
              emailVerified: fbUser.emailVerified
            }).catch(() => {});
          } else {
            // Create user profile document on first login
            userProfile = {
              uid: fbUser.uid,
              email: fbUser.email,
              displayName: fbUser.displayName || 'User',
              photoURL: fbUser.photoURL || null,
              role: 'user', // Default role
              emailVerified: fbUser.emailVerified,
              createdAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString(),
              mfaEnabled: false,
            };

            await setDoc(userDocRef, {
              ...userProfile,
              createdAt: serverTimestamp(),
              lastLoginAt: serverTimestamp()
            }).catch((err) => console.warn("Firestore profile save skipped/fallback:", err));
          }

          if (userProfile.disabled) {
            setError("Your account has been suspended by an administrator.");
            await firebaseSignOut(auth);
            setUser(null);
            setToken(null);
            setAuthCookie(null);
            setLoading(false);
            return;
          }

          setUser(userProfile);
          const idToken = await fbUser.getIdToken();
          setToken(idToken);
          setAuthCookie(idToken);
        } catch (err: any) {
          console.error("Error building user profile:", err);
          setError("Failed to initialize user session: " + err.message);
        }
      } else {
        setUser(null);
        setToken(null);
        setAuthCookie(null);
      }
      setLoading(false);
    });

    const unsubscribeToken = onIdTokenChanged(auth, async (fbUser) => {
      if (fbUser) {
        const refreshedToken = await fbUser.getIdToken();
        setToken(refreshedToken);
        setAuthCookie(refreshedToken);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeToken();
    };
  }, []);

  const signInWithEmail = async (email: string, pass: string) => {
    setError(null);
    setLoading(true);
    try {
      if (!isFirebaseConfigured) {
        // Fallback demo authentication
        let savedRole: UserRole = 'user';
        if (email.includes('admin')) savedRole = 'admin';
        else if (email.includes('editor')) savedRole = 'editor';

        const mockUser: UserProfile = {
          uid: 'usr_' + Date.now().toString(36),
          email,
          displayName: email.split('@')[0],
          photoURL: null,
          role: savedRole,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          mfaEnabled: false
        };
        setUser(mockUser);
        localStorage.setItem(LOCAL_STORAGE_MOCK_USER, JSON.stringify(mockUser));
        const demoTok = `demo_jwt_token_${mockUser.uid}_${savedRole}`;
        setToken(demoTok);
        setAuthCookie(demoTok);
        addAuditLog('LOGIN', `Email login successful (${mockUser.role})`, email, mockUser.uid);
        return;
      }

      const res = await signInWithEmailAndPassword(auth, email, pass);
      addAuditLog('LOGIN', 'Email authentication completed successfully', email, res.user.uid);
    } catch (err: any) {
      console.error("Sign in error:", err);
      let msg = err.message || "Failed to sign in. Please check your credentials.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = "Invalid email or password. Please verify your credentials.";
      } else if (err.code === 'auth/too-many-requests') {
        msg = "Access temporarily blocked due to multiple failed login attempts. Please try again later or reset password.";
      }
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string, requestedRole: UserRole = 'user') => {
    setError(null);
    setLoading(true);
    try {
      if (!isFirebaseConfigured) {
        const mockUser: UserProfile = {
          uid: 'usr_' + Date.now().toString(36),
          email,
          displayName: name,
          photoURL: null,
          role: requestedRole,
          emailVerified: false,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          mfaEnabled: false
        };
        setUser(mockUser);
        localStorage.setItem(LOCAL_STORAGE_MOCK_USER, JSON.stringify(mockUser));
        const demoTok = `demo_jwt_token_${mockUser.uid}_${requestedRole}`;
        setToken(demoTok);
        setAuthCookie(demoTok);
        addAuditLog('REGISTER', `Registered new account (${requestedRole})`, email, mockUser.uid);
        return;
      }

      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(res.user, { displayName: name });
      
      // Send email verification
      await sendEmailVerification(res.user).catch((err) => console.warn("Verification email send error:", err));

      // Create user record in Firestore
      const userDocRef = doc(db, 'users', res.user.uid);
      await setDoc(userDocRef, {
        uid: res.user.uid,
        email,
        displayName: name,
        photoURL: null,
        role: requestedRole,
        emailVerified: false,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        mfaEnabled: false
      });

      addAuditLog('REGISTER', `User created account and verification email sent`, email, res.user.uid);
    } catch (err: any) {
      console.error("Registration error:", err);
      let msg = err.message || "Failed to create account.";
      if (err.code === 'auth/email-already-in-use') {
        msg = "An account with this email address already exists.";
      } else if (err.code === 'auth/weak-password') {
        msg = "Password is too weak. Please use at least 6 characters with mixed letters and numbers.";
      }
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      if (!isFirebaseConfigured) {
        const mockGoogleUser: UserProfile = {
          uid: 'usr_g_' + Date.now().toString(36),
          email: 'google.user@example.com',
          displayName: 'Google Authenticated User',
          photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
          role: 'user',
          emailVerified: true,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          mfaEnabled: false
        };
        setUser(mockGoogleUser);
        localStorage.setItem(LOCAL_STORAGE_MOCK_USER, JSON.stringify(mockGoogleUser));
        const demoTok = `demo_jwt_token_${mockGoogleUser.uid}_user`;
        setToken(demoTok);
        setAuthCookie(demoTok);
        addAuditLog('LOGIN', 'Google OAuth sign-in completed', mockGoogleUser.email!, mockGoogleUser.uid);
        return;
      }

      const res = await signInWithPopup(auth, googleProvider);
      addAuditLog('LOGIN', 'Google OAuth popup authentication successful', res.user.email!, res.user.uid);
    } catch (err: any) {
      console.error("Google Auth error:", err);
      let msg = err.message || "Google authentication failed.";
      if (err.code === 'auth/popup-closed-by-user') {
        msg = "Sign-in popup was closed before completing authentication.";
      }
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email: string) => {
    setError(null);
    try {
      if (!isFirebaseConfigured) {
        addAuditLog('PASSWORD_RESET', 'Password reset email triggered', email);
        return;
      }
      await sendPasswordResetEmail(auth, email);
      addAuditLog('PASSWORD_RESET', 'Password reset link sent to email', email);
    } catch (err: any) {
      console.error("Reset password error:", err);
      const msg = err.message || "Unable to send password reset link.";
      setError(msg);
      throw new Error(msg);
    }
  };

  const sendVerificationEmail = async () => {
    setError(null);
    try {
      if (!isFirebaseConfigured) {
        if (user) {
          const updated = { ...user, emailVerified: true };
          setUser(updated);
          localStorage.setItem(LOCAL_STORAGE_MOCK_USER, JSON.stringify(updated));
        }
        addAuditLog('EMAIL_VERIFICATION_SENT', 'Verification link sent to user email');
        return;
      }
      if (firebaseUser) {
        await sendEmailVerification(firebaseUser);
        addAuditLog('EMAIL_VERIFICATION_SENT', 'Email verification trigger executed', firebaseUser.email!, firebaseUser.uid);
      } else {
        throw new Error("No active user session found to send verification email.");
      }
    } catch (err: any) {
      console.error("Verification email error:", err);
      const msg = err.message || "Failed to send verification email.";
      setError(msg);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (user) {
        addAuditLog('LOGOUT', 'User signed out of session', user.email!, user.uid);
      }
      if (isFirebaseConfigured) {
        await firebaseSignOut(auth);
      }
      setUser(null);
      setFirebaseUser(null);
      setToken(null);
      setAuthCookie(null);
      localStorage.removeItem(LOCAL_STORAGE_MOCK_USER);
    } catch (err: any) {
      console.error("Sign out error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Helper function allowing instant role switching for rapid interactive testing & preview
  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    const updatedUser: UserProfile = { ...user, role: newRole };
    setUser(updatedUser);
    const updatedTok = `demo_jwt_token_${user.uid}_${newRole}`;
    setToken(updatedTok);
    setAuthCookie(updatedTok);

    if (!isFirebaseConfigured) {
      localStorage.setItem(LOCAL_STORAGE_MOCK_USER, JSON.stringify(updatedUser));
    } else {
      const userRef = doc(db, 'users', user.uid);
      updateDoc(userRef, { role: newRole }).catch(() => {});
    }

    addAuditLog('ROLE_CHANGE', `User switched active role permission to '${newRole}'`, user.email!, user.uid);
  };

  const refreshToken = async (): Promise<string | null> => {
    if (firebaseUser) {
      const freshToken = await firebaseUser.getIdToken(true);
      setToken(freshToken);
      setAuthCookie(freshToken);
      return freshToken;
    }
    return token;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        token,
        loading,
        error,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        sendPasswordReset,
        sendVerificationEmail,
        logout,
        switchRole,
        auditLogs,
        clearError: () => setError(null),
        refreshToken,
        isDemoMode: !isFirebaseConfigured
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
