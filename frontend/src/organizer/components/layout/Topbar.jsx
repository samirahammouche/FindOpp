import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { BASE_PATH } from "../../config";
import Doodle from "../ui/Doodle";
import Logo from "../ui/Logo";

export default function Topbar({ menuOpen, onToggleMenu }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");

  const submit = (event) => {
    event.preventDefault();
    navigate(`${BASE_PATH}/publications${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
  };

  return (
    <header className="topbar">
      <button type="button" className="burger" aria-label="Open the menu" aria-controls="sidebar" aria-expanded={menuOpen} onClick={onToggleMenu}>
        <span />
        <span />
        <span />
      </button>
      <Link to={BASE_PATH} className="topbar__logo">
        <Logo variant="dark" size={32} />
      </Link>
      <h1 className="topbar__title">Organizer space</h1>
      <form className="topbar__search" onSubmit={submit} role="search">
        <Doodle name="book" color="blue" size={30} />
        <input type="search" placeholder="Search publications…" aria-label="Search publications" value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>
      <Link to={`${BASE_PATH}/profile#settings`} className="topbar__bell" title="Notifications">
        <Doodle name="bell" color="blue" size={34} />
      </Link>
    </header>
  );
}
