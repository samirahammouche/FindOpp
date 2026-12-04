// Development only (VITE_DEMO_LOGIN=1): builds the JWT the Auth service would give to the demo organizer.
// HS256, signed with the shared secret, so the backend accepts it like a real token.
import { DEMO_USER_ID, DEV_JWT_SECRET } from "../config";

const encoder = new TextEncoder();

function base64url(bytes) {
  let binary = "";
  new Uint8Array(bytes).forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function demoToken() {
  const header = base64url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payload = base64url(
    encoder.encode(
      JSON.stringify({
        user_id: DEMO_USER_ID,
        role: "organizer",
        email: "demo@findopp.example",
        exp: Math.floor(Date.now() / 1000) + 8 * 3600,
      })
    )
  );
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(DEV_JWT_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${header}.${payload}`));
  return `${header}.${payload}.${base64url(signature)}`;
}
