const API_BASE = 'http://127.0.0.1:8081/api/auth';

function getToken() {
  return localStorage.getItem('token');
}
function getAccessToken(){
  return localStorage.getItem('access_token');
}
function getRefreshToken(){
  return localStorage.getItem('refresh_token');
}
function setTokens({ access, refresh }) {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
}
function clearTokens() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}
async function rawRequest(path,{method = 'GET', body, accessToken} = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { res, data };
}
/**
 * 
 * try to refresh the access token using the stored refresh token
 * returns the new access token or null if refresh failed 
 */
async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  
  const { res, data } = await rawRequest('/refresh/', {
    method: 'POST',
    body: { refresh },
  });
  
  if(!res.ok) {
    clearTokens();
    return null;
  }
  
  setTokens({ access: data.access, refresh: refreshToken });
  return data.access;
}
/**
 * Authenticated request with automatic  access token refresh on 401 response
 */
async function  request(path, {method = 'GET', body, auth = false } = {}) {
  let accessToken = auth ? getAccessToken() : null;
  let { res, data } = await rawRequest(path, { method, body, accessToken });
  
  if (auth && res.status === 401) {
    const newAccessToken = await tryRefreshToken();
    if (newAccessToken) {
      ({ res, data } = await rawRequest(path, { method, body, accessToken: newAccessToken }));
    }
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
  signup: (payload) => request('/signup/', { method: 'POST', body: payload }),
  login: (payload) => request('/login/', { method: 'POST', body: payload }),
  logout: () => request('/logout/', { method: 'POST', body: {refresh: getRefreshToken()}, auth: true }),
  getProfile: () => request('/profile/', { auth: true }),
  updateProfile: (payload) => request('/profile/', { method: 'PUT', body: payload, auth: true }),
};

export {getAccessToken, getRefreshToken, setTokens, clearTokens};
