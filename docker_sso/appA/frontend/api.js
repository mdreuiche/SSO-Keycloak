import keycloak from './keycloak';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api/auth';

async function request(path, { method = 'GET', body } = {}) {
  try {
    await keycloak.updateToken(30);
  } catch (e) {
    keycloak.login();
    throw e;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${keycloak.token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }

  if (!res.ok) {
    const error = new Error('API error');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  getProfile: () => request('/profile/'),
  updateProfile: (payload) => request('/profile/', { method: 'PUT', body: payload }),
  adminPing: () => request('/admin/ping/'),
};
