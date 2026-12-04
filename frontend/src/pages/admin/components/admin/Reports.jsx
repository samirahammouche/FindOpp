import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { IconBlob } from '../ui/Icon.jsx'
import PageTitle from '../ui/PageTitle.jsx'
import './Reports.css'

export default function Reports({ reports, onReview }) {
  return (
    <section id="reports" className="admin-section reports-section" aria-labelledby="reports-heading">
      <PageTitle className="reports-section__title" text="Reports" />
      <span id="reports-heading" className="visually-hidden">
        Reports
      </span>

      <div className="reports-card admin-card">
        {reports.length ? (
          <ul className="reports-list">
            {reports.map((report) => (
              <li className="reports-row" key={report.id}>
                <IconBlob icon={report.icon} color={report.blob} size={32} iconSize={17} />
                <div className="reports-row__text">
                  <h3 className="reports-row__title">{report.title}</h3>
                  <p className="reports-row__organizer">{report.organizer}</p>
                </div>
                <Button variant="soft" className="reports-row__review" onClick={() => onReview(report)}>
                  Review
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="No reports to review." />
        )}
      </div>
    </section>
  )
}
