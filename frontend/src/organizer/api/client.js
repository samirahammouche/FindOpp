// Client of the Organizer service REST API (backend/organizer-service).
// Every call sends the JWT of the organizer in the header "Authorization: Bearer <token>".
import { getToken } from "../auth/token";

export class APIError extends Error {
  /** The API answered with an error (400 validation, 404 not found...). */
  constructor(status, data) {
    super(`API error ${status}`);
    this.status = status;
    this.data = data;
  }

  /** Errors as {field: [messages]}; {"detail": "..."} becomes {"__all__": [...]}. */
  get errors() {
    const data = this.data;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      const keys = Object.keys(data);
      if (keys.length === 1 && keys[0] === "detail") return { __all__: [String(data.detail)] };
      return Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, Array.isArray(value) ? value.map(String) : [String(value)]])
      );
    }
    return { __all__: [String(data)] };
  }
}

export class Unauthorized extends Error {}      // missing, invalid or expired token (401) / not an organizer (403)
export class ProfileMissing extends Error {}    // valid token but the organizer profile does not exist yet
export class APIUnavailable extends Error {}    // the Organizer service cannot be reached

let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function request(method, path, { params, json, files } = {}) {
  let url = path.startsWith("/") ? path : `/api/organizer/${path}`;
  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") query.set(key, value);
    });
    if ([...query].length) url += `?${query}`;
  }

  const headers = { Accept: "application/json", Authorization: `Bearer ${getToken()}` };
  let body;
  if (files) {
    body = new FormData();
    Object.entries(files).forEach(([name, file]) => body.append(name, file));
  } else if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  let response;
  try {
    response = await fetch(url, { method, headers, body });
  } catch {
    throw new APIUnavailable("The Organizer service is unreachable.");
  }

  if (response.status === 401 || response.status === 403) {
    if (onUnauthorized) onUnauthorized();
    throw new Unauthorized();
  }

  let data = null;
  try {
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (response.status === 404 && data && String(data.detail || "").startsWith("No organizer profile")) {
    throw new ProfileMissing();
  }
  if (response.status >= 500) throw new APIUnavailable("The Organizer service had a problem.");
  if (response.status >= 400) throw new APIError(response.status, data);
  return data;
}
