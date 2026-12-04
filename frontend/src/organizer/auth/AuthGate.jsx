import { useCallback, useEffect, useState } from "react";
import { APIUnavailable, ProfileMissing, Unauthorized, getProfile, setUnauthorizedHandler } from "../api";
import Logo from "../components/ui/Logo";
import Spinner from "../components/ui/Spinner";
import { DEMO_LOGIN, LOGIN_URL } from "../config";
import { OrganizerContext } from "../context/OrganizerContext";
import { clearToken, createDemoToken, ensureToken } from "./token";

function goToLogin() {
  window.location.assign(LOGIN_URL);
}

function Notice({ title, message, onRetry }) {
  return (
    <div className="page-center">
      <div className="card center-card">
        <Logo variant="dark" size={44} />
        <h1 className="h2">{title}</h1>
        <p className="muted">{message}</p>
        {onRetry && <button type="button" className="btn btn--primary" onClick={onRetry}>Try again</button>}
      </div>
    </div>
  );
}

async function fetchProfile() {
  try {
    return await getProfile();
  } catch (error) {
    if (!(error instanceof Unauthorized) || !DEMO_LOGIN) throw error;
    clearToken();
    await createDemoToken();          // the stored token had expired: sign in again as the demo organizer
    return getProfile();
  }
}

/**
 * Protects the organizer space.
 * The token given by the Auth service is in the browser; the backend checks it on every call.
 * No token / refused token -> the organizer is sent to the login page of the Auth service.
 */
export default function AuthGate({ children }) {
  const [state, setState] = useState({ status: "loading" });
  const [organization, setOrganization] = useState(null);

  const bootstrap = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const token = await ensureToken();
      if (!token) {
        setState({ status: "redirect" });
        goToLogin();
        return;
      }
      setOrganization(await fetchProfile());
      // From now on, a refused token (expired during the visit) sends the organizer back to the login.
      setUnauthorizedHandler(() => {
        clearToken();
        if (DEMO_LOGIN) window.location.reload();
        else goToLogin();
      });
      setState({ status: "ready" });
    } catch (error) {
      if (error instanceof Unauthorized) {
        clearToken();
        if (DEMO_LOGIN) {
          setState({ status: "denied", message: "The backend refused the demo token. Check that VITE_JWT_SECRET is the same as JWT_SECRET of the backend." });
        } else {
          setState({ status: "redirect" });
          goToLogin();
        }
      } else if (error instanceof ProfileMissing) {
        setState({ status: "missing" });
      } else {
        setState({ status: "unavailable", message: error instanceof APIUnavailable ? error.message : "Something went wrong." });
      }
    }
  }, []);

  useEffect(() => {
    bootstrap();
    return () => setUnauthorizedHandler(null);
  }, [bootstrap]);

  switch (state.status) {
    case "ready":
      return <OrganizerContext.Provider value={{ organization, setOrganization }}>{children}</OrganizerContext.Provider>;
    case "redirect":
      return <Spinner label="Redirecting to the sign-in page…" />;
    case "denied":
      return <Notice title="Access refused" message={state.message} onRetry={bootstrap} />;
    case "missing":
      return <Notice title="We'll be right back" message="Your organizer profile is being created. Please try again in a few seconds." onRetry={bootstrap} />;
    case "unavailable":
      return <Notice title="We'll be right back" message={state.message} onRetry={bootstrap} />;
    default:
      return <Spinner />;
  }
}
