import { CATEGORIES, ORDERINGS, STATUS_FILTER } from "../../utils/constants";

/** Search + status + category + ordering of "My publications". */
export default function PublicationFilters({ search, onSearch, values, onChange }) {
  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()}>
      <input type="search" placeholder="Search publications…" aria-label="Search" value={search} onChange={(e) => onSearch(e.target.value)} />
      <select aria-label="Status" value={values.status} onChange={(e) => onChange("status", e.target.value)}>
        {STATUS_FILTER.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select aria-label="Category" value={values.category} onChange={(e) => onChange("category", e.target.value)}>
        <option value="">Category: all</option>
        {CATEGORIES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select aria-label="Order" value={values.ordering || "newest"} onChange={(e) => onChange("ordering", e.target.value)}>
        {ORDERINGS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </form>
  );
}
