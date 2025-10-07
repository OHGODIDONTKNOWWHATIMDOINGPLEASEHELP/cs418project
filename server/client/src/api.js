const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
export async function api(path, { method='GET', body, headers } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(headers||{}) },
    credentials: 'include',             // required for session cookie
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
