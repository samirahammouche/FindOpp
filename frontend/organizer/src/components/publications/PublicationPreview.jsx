import { CATEGORIES, FUNDING } from "../../utils/constants";
import { longDate, spaced } from "../../utils/format";
import Doodle from "../ui/Doodle";

/** "Live preview" next to the form: shows how the publication will look. */
export default function PublicationPreview({ values, coverUrl, organization, flash }) {
  const category = CATEGORIES.find((c) => c.value === values.category);
  const funding = FUNDING.find((f) => f.value === values.funding_type);

  const location = [values.location.trim(), values.is_remote ? (values.location.trim() ? "Hybrid" : "Remote") : ""].filter(Boolean).join(" · ");
  const money = values.amount && Number(values.amount) > 0
    ? `${spaced(values.amount)} ${values.currency === "DZD" ? "DA" : values.currency}` : "";
  const start = values.start_date;
  const end = values.end_date;
  const dates = start && end ? `${longDate(start, false)} – ${longDate(end)}` : longDate(start);

  return (
    <aside className="preview-col">
      <div className={`card preview ${flash ? "is-updating" : ""}`}>
        <h3 className="h3">Live preview</h3>
        <div className="preview__cover" style={coverUrl ? { backgroundImage: `url('${coverUrl}')` } : undefined} />
        <span className={`badge badge--${values.category}`}>{category?.label}</span>
        <p className="preview__org">{organization?.name} {organization?.is_verified ? "✓" : ""}</p>
        <h4 className="preview__title" data-preview="title">{values.title.trim() || "Publication title"}</h4>
        <p className="muted">{values.short_description.trim() || "Short description"}</p>
        <p className="preview__meta">{location}</p>
        <p className="preview__money">{[money, funding?.label].filter(Boolean).join(" · ")}</p>
        <p className="preview__meta">{dates}</p>
        <p className="preview__deadline">{values.application_deadline ? `Applications open until ${longDate(values.application_deadline)}` : ""}</p>
        <span className="btn btn--primary btn--block">View opportunity →</span>
      </div>
      <div className="card info-card">
        <Doodle name="book" color="blue" size={44} />
        <h4 className="h3">Clear, useful, accessible.</h4>
        <p className="muted small">
          The preview reflects your category and funding selections. Your publication will be reviewed before it goes live.
        </p>
      </div>
    </aside>
  );
}
