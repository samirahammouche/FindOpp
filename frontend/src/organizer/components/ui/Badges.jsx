export function StatusBadge({ status, label }) {
  return <span className={`status status--${status || "draft"}`}>{label || "Draft"}</span>;
}

export function CategoryBadge({ category, label }) {
  return <span className={`badge badge--${category || "hackathon"}`}>{label}</span>;
}
