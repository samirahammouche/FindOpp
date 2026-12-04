import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In development the browser only talks to Vite (http://localhost:5173).
// Vite forwards the API calls to the backend, so no CORS setup is needed.
// In production the team's gateway does the same job (Traefik routes /api and /organizer-media).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const organizerApi = env.VITE_ORGANIZER_API_URL || "http://127.0.0.1:8002";

  const proxy = {};
  // Auth service (password change). Declared first: the first matching prefix wins.
  if (env.VITE_AUTH_API_URL) proxy["/api/auth"] = { target: env.VITE_AUTH_API_URL, changeOrigin: true };
  proxy["/api"] = { target: organizerApi, changeOrigin: true };
  proxy["/organizer-media"] = { target: organizerApi, changeOrigin: true };

  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 5173, proxy },
  };
});
