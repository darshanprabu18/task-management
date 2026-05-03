/**
 * API base: use Vite proxy in dev (/api), or full URL in production.
 */
const BASE = import.meta.env.VITE_API_URL || '';

function authHeaders(token) {
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function handleRes(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.message || res.statusText || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

export async function register(payload) {
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handleRes(res);
}

export async function login(payload) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handleRes(res);
}

export async function fetchMe(token) {
  const res = await fetch(`${BASE}/api/auth/me`, {
    headers: authHeaders(token),
  });
  return handleRes(res);
}

export async function fetchTasks(token, { status, search } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (search?.trim()) params.set('search', search.trim());
  const q = params.toString();
  const url = `${BASE}/api/tasks${q ? `?${q}` : ''}`;
  const res = await fetch(url, { headers: authHeaders(token) });
  return handleRes(res);
}

export async function createTask(token, body) {
  const res = await fetch(`${BASE}/api/tasks`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleRes(res);
}

export async function updateTask(token, id, body) {
  const res = await fetch(`${BASE}/api/tasks/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleRes(res);
}

export async function deleteTask(token, id) {
  const res = await fetch(`${BASE}/api/tasks/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return handleRes(res);
}
