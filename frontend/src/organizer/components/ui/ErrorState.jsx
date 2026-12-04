import { APIUnavailable } from "../../api";

/** Shown when a page could not load its data. */
export default function ErrorState({ error, onRetry }) {
  const unavailable = error instanceof APIUnavailable;
  return (
    <div className="card center-card" style={{ margin: "40px auto" }}>
      <h2 className="h2">{unavailable ? "We'll be right back" : "Something went wrong"}</h2>
      <p className="muted">{unavailable ? error.message : "The page could not be loaded. Please try again."}</p>
      {onRetry && <button type="button" className="btn btn--primary" onClick={onRetry}>Try again</button>}
    </div>
  );
}
