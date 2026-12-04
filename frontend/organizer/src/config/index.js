// Settings of the organizer space (values come from .env, see .env.example).

export const BASE_PATH = "/organizer";            // the organizer pages live under /organizer
export const PAGE_SIZE = 6;                       // same as PAGE_SIZE of the API

export const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "token";
export const LOGIN_URL = import.meta.env.VITE_AUTH_LOGIN_URL || "/login";

// Development only: no token -> sign in as the demo organizer.
// `import.meta.env.DEV` is false in a production build, so this code and the secret are removed from it.
export const DEMO_LOGIN = import.meta.env.DEV && import.meta.env.VITE_DEMO_LOGIN !== "0";
export const DEMO_USER_ID = Number(import.meta.env.VITE_DEMO_USER_ID || 1);
export const DEV_JWT_SECRET = import.meta.env.DEV
  ? import.meta.env.VITE_JWT_SECRET || "dev-shared-secret-change-me"
  : "";
