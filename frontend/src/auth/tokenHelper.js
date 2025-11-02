// tokenHelper.js
// Helper for JWT token management in React (Django SimpleJWT)

export function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
}

export async function getValidAccessToken() {
  const access = localStorage.getItem('access');
  const refresh = localStorage.getItem('refresh');
  if (!access) return null;
  const payload = parseJwt(access);
  if (!payload) return null;
  const now = Math.floor(Date.now() / 1000);
  // If token is not expired, return it
  if (payload.exp && payload.exp > now + 10) {
    return access;
  }
  // Try to refresh
  if (refresh) {
    try {
      const res = await fetch('http://localhost:8000/api/token/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      const data = await res.json();
      if (res.ok && data.access) {
        localStorage.setItem('access', data.access);
        return data.access;
      }
    } catch (e) {}
  }
  // If refresh fails, clear tokens and redirect
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  localStorage.removeItem('user_type');
  localStorage.removeItem('username');
  window.location.href = '/login';
  return null;
}

export function getUserTypeFromToken() {
  const access = localStorage.getItem('access');
  if (!access) return null;
  const payload = parseJwt(access);
  return payload && payload.user_type ? payload.user_type : null;
} 