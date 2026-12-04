import { Link } from "react-router-dom";
import { BASE_PATH } from "../../config";
import { usePublicationActions } from "../../hooks/usePublicationActions";
import { shortDate, spaced } from "../../utils/format";
import { stagger } from "../../utils/icons";
import Doodle from "../ui/Doodle";
import Icon from "../ui/Icon";
import { CategoryBadge, StatusBadge } from "../ui/Badges";
import RowMenu from "../ui/RowMenu";

/** The table of publications (Overview and "My publications"). */
export default function PublicationTable({ publications, onChanged }) {
  const actions = usePublicationActions(onChanged);

  if (!publications.length) {
    return (
      <div className="card table-card">
        <div className="empty">
          <Doodle name="book" color="blue" size={56} />
          <p>
            <strong>No publications here yet.</strong>
            <br />
            Create your first opportunity in a few minutes.
          </p>
          <Link to={`${BASE_PATH}/publications/new`} className="btn btn--primary">
            <Icon name="plus" /> New publication
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card table-card">
      <table className="table">
        <thead>
          <tr>
            <th>Publication</th><th>Category</th><th>Status</th><th>Deadline</th><th>Views</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {publications.map((p, index) => {
            const menu = [];
            if (p.status === "draft" || p.status === "rejected") menu.push({ label: "Submit for review", onClick: () => actions.submit(p) });
            menu.push({ label: "Duplicate", onClick: () => actions.duplicate(p) });
            menu.push({ label: "Delete", danger: true, onClick: () => actions.remove(p) });
            return (
              <tr key={p.id} className="animate" style={stagger(index)}>
                <td data-label="Publication">
                  <Link to={`${BASE_PATH}/publications/${p.id}/edit`} className="table__title">{p.title}</Link>
                </td>
                <td data-label="Category"><CategoryBadge category={p.category} label={p.category_label} /></td>
                <td data-label="Status"><StatusBadge status={p.status} label={p.status_label} /></td>
                <td data-label="Deadline" className="muted">{shortDate(p.application_deadline)}</td>
                <td data-label="Views"><strong>{p.views_count ? spaced(p.views_count) : "—"}</strong></td>
                <td data-label="Actions" className="table__actions">
                  {p.status !== "expired" && (
                    <>
                      <Link to={`${BASE_PATH}/publications/${p.id}/edit`}>Edit</Link> ·
                    </>
                  )}
                  <RowMenu items={menu} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
