const API_BASE_URL = 'http://localhost:3000/api';

function apiAssetUrl(path) {
  return new URL(path, new URL(API_BASE_URL).origin).href;
}

function getAuthToken() {
  return localStorage.getItem('netviet_token') || '';
}

async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  let data = {};
  try {
    data = await response.json();
    if (!data || typeof data !== 'object') data = {};
  } catch {
    data = {};
  }
  if (!response.ok) {
    const error = new Error(data.message || 'Có lỗi xảy ra khi gọi máy chủ.');
    error.status = response.status;
    error.code = data.code;
    error.data = data;
    throw error;
  }
  return data;
}
