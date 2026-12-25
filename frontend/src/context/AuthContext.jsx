import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      toast.error('Your session expired. Please sign in again.', { id: 'session-expired' });
    };
    window.addEventListener('gdcb-session-expired', handleSessionExpired);

    // Re-validate cookie session on mount so Back button after logout cannot show protected data
    if (authService.getCurrentUser()) {
      authService.verifySession().then(setUser).catch(() => setUser(null));
    }

    return () => window.removeEventListener('gdcb-session-expired', handleSessionExpired);
  }, []);

  const login = async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const updateProfile = async (updates) => {
    const updated = await authService.updateCurrentUser(updates);
    if (updated) {
      setUser(updated);
    }
    return updated;
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) throw new Error('Not authenticated');
    return authService.changePassword(user.email, currentPassword, newPassword);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
