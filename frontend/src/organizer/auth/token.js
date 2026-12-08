// The JWT given by the Auth service. The backend checks it on every call: here we only keep it.
import { DEMO_LOGIN, TOKEN_KEY } from "../config";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage blocked: the token is lost on reload */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* nothing to clear */
  }
}

// The team's login page can also send the user here with  /organizer?token=<JWT>
function readTokenFromUrl() {
  const url = new URL(window.location.href);
  const token = url.searchParams.get("token");
  if (!token) return;
  setToken(token);
  url.searchParams.delete("token");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
}

export async function createDemoToken() {
  const { demoToken } = await import("./devToken");   // dev only, never loaded in production
  const token = await demoToken();
  setToken(token);
  return token;
}

export async function ensureToken() {
  readTokenFromUrl();
  const token = getToken();
  if (token) return token;
  return DEMO_LOGIN ? createDemoToken() : null;
}
