const TOKEN_KEY = "access";
const REFRESH_KEY = "refresh";
const USER_KEY = "user";

const stores = () => [localStorage, sessionStorage];
const activeStore = () => stores().find((s) => s.getItem(TOKEN_KEY)) || sessionStorage;

export const session = {
  token: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  refresh: () => localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY),
  user() {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  },
  save(token, user, remember, refresh) {
    this.clear();
    const store = remember ? localStorage : sessionStorage;
    store.setItem(TOKEN_KEY, token);
    if (refresh) store.setItem(REFRESH_KEY, refresh);
    store.setItem(USER_KEY, JSON.stringify(user));
  },
  // after a refresh: update tokens in the store that already holds them
  setTokens(access, refresh) {
    const store = activeStore();
    store.setItem(TOKEN_KEY, access);
    if (refresh) store.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    stores().forEach((s) => [TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((k) => s.removeItem(k)));
  },
};

let refreshing = null;
async function refreshAccess() {
  if (!refreshing) {
    refreshing = (async () => {
      const refresh = session.refresh();
      if (!refresh) return false;
      const res = await fetch("/api/auth/refresh/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      session.setTokens(data.access, data.refresh);
      return true;
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
}

export async function api(path, { body, headers = {}, _retried, ...options } = {}) {
  const h = { ...headers };
  const isPublicAuth = /^\/api\/auth\/(login|register|refresh)\/?$/.test(path);
  const token = session.token();
  if (token && !isPublicAuth) h.Authorization = `Bearer ${token}`;

  let payload = body;
  if (body && !(body instanceof FormData)) {
    h["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(path, { ...options, headers: h, body: payload });

  if (res.status === 401 && !isPublicAuth && !_retried && token) {
    if (await refreshAccess()) return api(path, { body, headers, _retried: true, ...options });
    session.clear();
    window.location.assign("/login");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(errorMessage(data, "Something went wrong. Try again."));
    err.status = res.status;
    throw err;
  }
  return data;
}
// Turns Django/DRF error bodies into one readable sentence.
function errorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (data.message || data.error) return data.message || data.error;

  const [field, msgs] = Object.entries(data)[0] || [];
  if (!field) return fallback;
  const text = Array.isArray(msgs) ? msgs[0] : String(msgs);
  if (field === "non_field_errors") return text;
  const label = field.replace(/_/g, " ");
  return `${label.charAt(0).toUpperCase() + label.slice(1)}: ${text}`;
}

