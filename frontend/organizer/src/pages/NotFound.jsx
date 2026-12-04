import { Link } from "react-router-dom";
import { BASE_PATH } from "../config";

export default function NotFound() {
  return (
    <div className="card center-card" style={{ margin: "40px auto" }}>
      <h2 className="h2">Page not found</h2>
      <p className="muted">This page does not exist or was removed.</p>
      <Link to={BASE_PATH} className="btn btn--primary">Back to the Overview</Link>
    </div>
  );
}
