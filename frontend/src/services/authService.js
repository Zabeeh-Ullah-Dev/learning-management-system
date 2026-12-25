import { apiRequest, TOKEN_KEY, SESSION_TOKEN_KEY } from './api';

const USER_KEY = 'gdcb_lms_v1_auth_user';
const SESSION_USER_KEY = 'gdcb_lms_session_user';

const persistUser = (user, remember = true, token) => {
  const existingToken =
    token || sessionStorage.getItem(SESSION_TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(SESSION_USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(SESSION_TOKEN_KEY);
  if (!user) return;
  if (remember) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (existingToken) localStorage.setItem(TOKEN_KEY, existingToken);
  } else {
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    if (existingToken) sessionStorage.setItem(SESSION_TOKEN_KEY, existingToken);
  }
};

export const authService = {
  async login({ identifier, password, remember = true }) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, remember }),
    });

    persistUser(data.user, remember, data.token);
    return data.user;
  },

  async verifySession() {
    const user = await apiRequest('/auth/me');
    const isSession = Boolean(sessionStorage.getItem(SESSION_USER_KEY));
    persistUser(user, !isSession);
    return user;
  },

  getCurrentUser() {
    const sessionRaw = sessionStorage.getItem(SESSION_USER_KEY);
    if (sessionRaw) {
      try {
        return JSON.parse(sessionRaw);
      } catch {
        // ignore parse error
      }
    }
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async updateCurrentUser(updates) {
    const updated = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const isSession = Boolean(sessionStorage.getItem(SESSION_USER_KEY));
    persistUser(updated, !isSession);
    return updated;
  },

  async changePassword(_email, currentPassword, newPassword) {
    const data = await apiRequest('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    // Password change bumps tokenVersion; keep the fresh token or the next
    // request would look like an expired session.
    if (data.token) {
      const isSession = Boolean(sessionStorage.getItem(SESSION_USER_KEY));
      if (isSession) {
        sessionStorage.setItem(SESSION_TOKEN_KEY, data.token);
      } else {
        localStorage.setItem(TOKEN_KEY, data.token);
      }
    }
    return true;
  },

  async logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore if token already expired or server unreachable
    }
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(SESSION_USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
  },
};
