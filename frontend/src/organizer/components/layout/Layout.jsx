import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Toasts from "../ui/Toasts";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

/** Sidebar + top bar + the page. On a phone the sidebar slides in from the left (burger menu). */
export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen]);
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="layout">
      <Sidebar />
      {menuOpen && <div className="backdrop" onClick={() => setMenuOpen(false)} />}
      <div className="main">
        <Topbar menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(!menuOpen)} />
        <main className="content">
          <Toasts />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
