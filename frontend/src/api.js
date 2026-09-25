// Tiny API client. Reads REACT_APP_BACKEND_URL from env and prefixes /api.
// Admin token is persisted in localStorage.
const BASE = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
const API = `${BASE}/api`;

const TOKEN_KEY = "delfino_admin_token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {}
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

async function request(path, opts = {}) {
  const headers = { "Content-Type": "application/json" };
  if (opts.auth) {
    const tok = getToken();
    if (tok) headers.Authorization = `Bearer ${tok}`;
  }
  const res = await fetch(`${API}${path}`, {
    method: opts.method || "GET",
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) {
    if (res.status === 401 && opts.auth) {
      // Sessione admin scaduta: torna al login
      clearToken();
      window.location.href = "/admin/login";
      throw new Error("Sessione scaduta, effettua di nuovo il login");
    }
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = j.detail || detail;
    } catch {}
    throw new Error(detail);
  }
  if (res.status === 204) return undefined;
  return await res.json();
}

export const api = {
  base: API,
  backend: BASE,
  // Auth
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password } }),
  me: () => request("/auth/me", { auth: true }),
  // Public
  todayMenu: () => request("/menus/today"),
  getAllergens: () => request("/meta/allergens"),
  getMenuByDay: (day) => request(`/menus/${day}`),
  hotelInfo: () => request("/meta/info"),
  createOrder: (payload) => request("/orders", { method: "POST", body: payload }),
  // Admin
  listOrders: (q) => {
    const params = new URLSearchParams();
    if (q.date) params.set("date", q.date);
    if (q.table) params.set("table", q.table);
    const qs = params.toString();
    return request(`/orders${qs ? `?${qs}` : ""}`, { auth: true });
  },
  getOrder: (id) => request(`/orders/${id}`, { auth: true }),
  emailOrder: (id, to) =>
    request(`/orders/${id}/email`, { method: "POST", body: { to }, auth: true }),
  getSettings: () => request("/admin/settings", { auth: true }),
  updateSettings: (p) => request("/admin/settings", { method: "PUT", body: p, auth: true }),
  updateMenu: (day, payload) =>
    request(`/admin/menus/${day}`, { method: "PUT", body: payload, auth: true }),
  getKidsMenu: () => request("/kids_menu"),
  updateKidsMenu: (payload) =>
    request("/admin/kids_menu", { method: "PUT", body: payload, auth: true }),
  dailySummary: (date) => request(`/orders/summary/${date}`, { auth: true }),
  roomsStatus: (date) => request(`/admin/rooms-status/${date}`, { auth: true }),
  hotelRooms: () => request("/admin/rooms", { auth: true }),
  // Printing
  printStatus: () => request("/admin/print/status", { auth: true }),
  testPrint: () => request("/admin/print/test", { method: "POST", auth: true }),
  reprintOrder: (id) => request(`/admin/orders/${id}/print`, { method: "POST", auth: true }),
  printSummary: (date) => request(`/admin/print/summary/${date}`, { method: "POST", auth: true }),
};

export function pdfUrl(orderId, token) {
  return `${API}/orders/${orderId}/pdf?token=${encodeURIComponent(token)}`;
}

export function qrUrl(targetUrl) {
  return `${API}/qr.png${targetUrl ? `?url=${encodeURIComponent(targetUrl)}` : ""}`;
}
