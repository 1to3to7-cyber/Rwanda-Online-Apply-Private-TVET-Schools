const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'An error occurred' }));
    throw new Error(error.detail || 'An error occurred');
  }
  return res.json();
}

export const api = {
  get: (endpoint: string) => request(endpoint),
  post: (endpoint: string, data?: unknown) =>
    request(endpoint, { method: 'POST', body: data instanceof FormData ? data : JSON.stringify(data) }),
  put: (endpoint: string, data?: unknown) =>
    request(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint: string) => request(endpoint, { method: 'DELETE' }),
  upload: (endpoint: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request(endpoint, { method: 'POST', body: formData });
  },
};
