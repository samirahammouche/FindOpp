import { useState } from "react";
import { createPortal } from "react-dom";
import { CATEGORIES } from "../../utils/constants";
import { longDate, spaced } from "../../utils/format";
import Doodle from "../ui/Doodle";

/** "Live preview" next to the form: shows how the publication will look. */
export default function PublicationPreview({ values, coverUrl, organization, flash, publication }) {
  const category = CATEGORIES.find((c) => c.value === values.category);
  const [open, setOpen] = useState(false);

  const location = (values.location || "").trim();
  const money = values.amount && Number(values.amount) > 0
    ? `${spaced(values.amount)} ${values.currency === "DZD" ? "DA" : values.currency}` : "";
  const start = values.start_date;
  const end = values.end_date;
  const dates = start && end ? `${longDate(start, false)} – ${longDate(end)}` : longDate(start);
  const description = (values.full_description || "").replace(/<[^>]*>/g, " ").trim();

  return (
    <aside className="preview-col">
      <div className={`card preview ${flash ? "is-updating" : ""}`}>
        <h3 className="h3">Live preview</h3>
        <div className="preview__cover" style={coverUrl ? { backgroundImage: `url('${coverUrl}')` } : undefined} />
        <span className={`badge badge--${values.category}`}>{category?.label}</span>
        <p className="preview__org">{organization?.name} {organization?.is_verified ? "✓" : ""}</p>
        <h4 className="preview__title" data-preview="title">{values.title.trim() || "Publication title"}</h4>
        <p className="muted">{description ? description.slice(0, 160) : "Description"}</p>
        <p className="preview__meta">{location}</p>
        <p className="preview__money">{money}</p>
        <p className="preview__meta">{dates}</p>
        <p className="preview__deadline">{values.application_deadline ? `Applications open until ${longDate(values.application_deadline)}` : ""}</p>
        <button type="button" className="btn btn--primary btn--block" onClick={() => setOpen(true)}>View opportunity →</button>
      </div>
      <div className="card info-card">
        <Doodle name="book" color="blue" size={44} />
        <h4 className="h3">Clear, useful, accessible.</h4>
        <p className="muted small">
          The preview reflects your category and details. Your publication will be reviewed before it goes live.
        </p>
      </div>
      {open && createPortal(
        <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 20, maxWidth: 640, width: "100%", maxHeight: "90vh", overflowY: "auto", padding: 28 }}>
            {coverUrl && <div style={{ height: 220, borderRadius: 14, marginBottom: 16, backgroundSize: "cover", backgroundPosition: "center", backgroundImage: `url('${coverUrl}')` }} />}
            <span className={`badge badge--${values.category}`}>{category?.label}</span>
            <p className="preview__org">{organization?.name} {organization?.is_verified ? "✓" : ""}</p>
            <h2 className="h2" style={{ margin: "6px 0 12px" }}>{values.title.trim() || "Publication title"}</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{description || "No description yet."}</p>
            <p className="preview__meta">{[location, money, dates].filter(Boolean).join("  ·  ")}</p>
            {values.application_deadline && <p className="preview__deadline">Applications open until {longDate(values.application_deadline)}</p>}
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              {values.application_link && <a className="btn btn--primary" href={values.application_link} target="_blank" rel="noreferrer">Apply on the organizer's site</a>}
              {publication?.status === "approved" && <a className="btn btn--white" href={`/events/${publication.id}`} target="_blank" rel="noreferrer">Open the public page</a>}
              <button type="button" className="btn btn--white" onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </aside>
  );
}