import { Link, useLocation } from "react-router-dom";
import { clearToken } from "../../auth/token";
import { BASE_PATH, LOGIN_URL } from "../../config";
import { useOrganizer } from "../../context/OrganizerContext";
import { media } from "../../utils/format";
import Doodle from "../ui/Doodle";
import Logo from "../ui/Logo";

export default function Sidebar() {
  const { pathname } = useLocation();
  const { organization } = useOrganizer();
  const at = (path) => pathname === path || pathname === `${path}/`;

  const items = [
    { to: BASE_PATH, icon: "overview", color: "yellow", label: "Overview", active: at(BASE_PATH) },
    {
      to: `${BASE_PATH}/publications`, icon: "book", color: "blue", label: "My publications",
      active: pathname.startsWith(`${BASE_PATH}/publications`) && !pathname.startsWith(`${BASE_PATH}/publications/new`),
    },
    {
      to: `${BASE_PATH}/publications/new`, icon: "code", color: "blue", label: "Create a publication",
      active: pathname.startsWith(`${BASE_PATH}/publications/new`),
    },
    { to: `${BASE_PATH}/profile`, icon: "cap", color: "lavender", label: "Profile", active: pathname.startsWith(`${BASE_PATH}/profile`) },
    { to: `${BASE_PATH}/settings`, icon: "puzzle", color: "pink", label: "Settings", active: pathname.startsWith(`${BASE_PATH}/settings`) },
  ];

  // Log out: forget the organizer token AND the session of the main app, then go to the sign-in page.
  function logout() {
    clearToken();
    try {
      [localStorage, sessionStorage].forEach((store) => ["access", "refresh", "user"].forEach((key) => store.removeItem(key)));
    } catch {
      /* storage blocked: nothing to clear */
    }
    window.location.assign(LOGIN_URL);
  }

  return (
    <aside className="sidebar" id="sidebar">
      <Link to={BASE_PATH} className="sidebar__brand">
        <Logo variant="light" size={40} />
      </Link>
      <span className="sidebar__role">Organizer</span>

      <nav className="sidebar__nav" aria-label="Organizer space">
        {items.map((item) => (
          <Link key={item.label} to={item.to} className={`nav-item ${item.active ? "is-active" : ""}`}>
            <Doodle name={item.icon} color={item.color} size={30} /> {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__actions">
          <a href="/" className="sidebar__action">← Back to home page</a>
          <button type="button" className="sidebar__action" onClick={logout}>Log out</button>
        </div>
        <div className="org-chip">
          <span className="org-chip__logo">
            {organization?.logo_url ? <img src={media(organization.logo_url)} alt="" /> : <Doodle name="globe" color="pink" size={36} />}
          </span>
          <span>
            <strong>{organization?.name}</strong>
            <small>Organizer</small>
          </span>
        </div>
      </div>
    </aside>
  );
}
