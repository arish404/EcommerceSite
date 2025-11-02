import { getValidAccessToken } from './tokenHelper';

export async function authFetch(url, options = {}) {
  const token = await getValidAccessToken();
  if (!token) return null; // User will be redirected if needed

  const headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${token}`,
  };

  return fetch(url, { ...options, headers });
} 