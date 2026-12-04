import Badge from '../ui/Badge.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import './AllPublications.css'

const badgeVariantByStatus = {
  Pending: 'pending',
  Approved: 'approved',
  Draft: 'draft',
  Rejected: 'rejected',
}

export default function AllPublications({ publications, onDetails }) {
  return (
    <section id="all-publications" className="admin-section all-publications-section" aria-labelledby="all-publications-heading">
      <div className="all-publications-card admin-card">
        <h2 id="all-publications-heading" className="all-publications-card__title">
          All publications
        </h2>
        <p className="all-publications-card__subtitle">
          Track approved, pending and draft publications in one place.
        </p>

        {publications.length ? (
          <div className="all-publications-list">
            {publications.map((publication) => (
              <article className="all-publications-row" key={publication.id}>
                <h3 className="all-publications-row__title">{publication.title}</h3>
                <p className="all-publications-row__organizer">{publication.organizer}</p>
                <Badge variant={badgeVariantByStatus[publication.status] ?? 'draft'} className="all-publications-row__badge">
                  {publication.status}
                </Badge>
                <button
                  type="button"
                  className="all-publications-row__details"
                  onClick={() => onDetails(publication)}
                >
                  Details →
                </button>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState message="No publications match your search." />
        )}
      </div>
    </section>
  )
}
