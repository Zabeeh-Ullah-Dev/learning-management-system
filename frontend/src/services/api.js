const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Frontend and backend live on different vercel.app subdomains, which browsers
// treat as cross-site, so the auth cookie alone is not sent back reliably.
// The login response token is stored and sent as a Bearer header instead.
export const TOKEN_KEY = 'gdcb_lms_v1_auth_token';
export const SESSION_TOKEN_KEY = 'gdcb_lms_session_token';

const getStoredToken = () =>
  sessionStorage.getItem(SESSION_TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);

let sessionExpiredNotified = false;

// Recursively add `id` from MongoDB `_id` so all UI components work seamlessly
export const normalizeIds = (data) => {
  if (Array.isArray(data)) {
    return data.map(normalizeIds);
  }
  if (data && typeof data === 'object') {
    const normalized = {};
    for (const [key, val] of Object.entries(data)) {
      normalized[key] = normalizeIds(val);
    }
    if (normalized._id && !normalized.id) {
      normalized.id = normalized._id;
    }
    return normalized;
  }
  return data;
};

const fetchWithTimeout = async (url, options, timeoutMs = 10000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

export const pingHealth = async () => {
  try {
    await fetchWithTimeout(`${API_BASE_URL}/health`, { credentials: 'include' }, 4000);
  } catch {
    // Silent warm-up ping; ignore errors
  }
};

export async function apiRequest(endpoint, options = {}) {
  const token = endpoint === '/auth/login' ? null : getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const fetchOptions = {
    ...options,
    credentials: 'include',
    headers,
  };

  let response;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, fetchOptions, 10000);
      break;
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      throw new Error(
        'Unable to reach the LMS server. Please make sure the backend is running on port 5000 and try again.'
      );
    }
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && endpoint !== '/auth/login') {
      localStorage.removeItem('gdcb_lms_v1_auth_user');
      sessionStorage.removeItem('gdcb_lms_session_user');
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
      // Many parallel calls can 401 at once; notify only once, not per call.
      if (!sessionExpiredNotified) {
        sessionExpiredNotified = true;
        window.dispatchEvent(new Event('gdcb-session-expired'));
      }
    }
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  sessionExpiredNotified = false;
  return normalizeIds(payload);
}
