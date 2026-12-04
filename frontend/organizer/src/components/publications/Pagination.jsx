import { Link } from "react-router-dom";
import { plural } from "../../utils/format";

export default function Pagination({ shown, count, page, last, hrefFor }) {
  const numbers = Array.from({ length: last }, (_, i) => i + 1);
  return (
    <footer className="pagination">
      <span className="muted small">Showing {shown} of {count} publication{plural(count)}</span>
      <div className="pagination__pages">
        {page > 1 ? <Link className="page-btn" to={hrefFor(page - 1)}>Previous</Link> : <span className="page-btn is-disabled">Previous</span>}
        {numbers.map((n) => (
          <Link key={n} className={`page-btn page-btn--num ${n === page ? "is-active" : ""}`} to={hrefFor(n)}>{n}</Link>
        ))}
        {page < last ? <Link className="page-btn" to={hrefFor(page + 1)}>Next</Link> : <span className="page-btn is-disabled">Next</span>}
      </div>
    </footer>
  );
}
