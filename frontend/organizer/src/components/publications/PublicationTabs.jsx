import { Link } from "react-router-dom";
import { TABS } from "../../utils/constants";

/** All · Approved · Pending ... with the number of publications of each status. */
export default function PublicationTabs({ counts, current, hrefFor }) {
  return (
    <nav className="tabs" aria-label="Status">
      {TABS.map((tab) => (
        <Link key={tab.value} to={hrefFor(tab.value)} className={`tab ${tab.value === current ? "is-active" : ""}`}>
          {tab.label} · {counts?.[tab.value || "all"] ?? 0}
        </Link>
      ))}
    </nav>
  );
}
