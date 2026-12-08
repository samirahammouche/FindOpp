// Calls to the team's Auth service (login and password belong to it).
// Expected: POST /api/auth/password/change/  {"old_password", "new_password"}  (Authorization: Bearer <JWT>)
import { getToken } from "../auth/token";

export class AuthServiceError extends Error {
  constructor(errors) {
    super("Auth service error");
    this.errors = errors;
  }
}

export async function changePassword(oldPassword, newPassword) {
  let response;
  try {
    response = await fetch("/api/auth/password/change/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
    });
  } catch {
    throw new AuthServiceError({ __all__: ["The Auth service is unreachable. Please try again."] });
  }
  if (response.ok) return;

  if (response.status === 400 || response.status === 401) {
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }
    const errors = data && Object.keys(data).length ? data : { __all__: ["Wrong email or password."] };
    throw new AuthServiceError(errors);
  }
  throw new AuthServiceError({ __all__: ["The Auth service had a problem. Please try again."] });
}
