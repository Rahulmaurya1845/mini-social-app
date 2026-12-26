const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(user && { Authorization: `Bearer ${user.token}` }) },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && user) { localStorage.removeItem('user'); location.reload(); }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
