import { useState } from 'react'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import PageTitle from '../ui/PageTitle.jsx'
import Photo from '../ui/Photo.jsx'
import './PublicationsToReview.css'

const tabs = ['All', 'Hackathons', 'Scholarships', 'Events', 'Clubs']

const badgeVariantByCategory = {
  Hackathon: 'hackathon',
  Scholarship: 'scholarship',
  Event: 'event',
  Club: 'club',
}

export default function PublicationsToReview({ publications, onApprove, onReject, onViewDetails }) {
  const [activeTab, setActiveTab] = useState('All')

  const visiblePublications = publications.filter((publication) => {
    if (activeTab === 'All') return true
    return `${publication.category}s` === activeTab
  })

  return (
    <section id="review-publications" className="admin-section review-section" aria-labelledby="review-heading">
      <PageTitle
        className="review-section__title"
        text="Publications to"
        italic="review"
        subtitle="Check the information, dates and application link."
      />
      <span id="review-heading" className="visually-hidden">
        Publications to review
      </span>

      <div className="review-tabs" role="tablist" aria-label="Publication categories">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`review-tab ${activeTab === tab ? 'review-tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <p className="review-caption">{activeTab === 'All' ? 'All categories' : activeTab}</p>

      <div className="review-table admin-card">
        <div className="review-table__header" aria-hidden="true">
          <span>Publication</span>
          <span>Organizer</span>
          <span>Category</span>
          <span>Deadline</span>
          <span>Submitted on</span>
          <span>Decision</span>
        </div>

        {visiblePublications.length ? (
          <div className="review-table__body">
            {visiblePublications.map((publication) => (
              <article className="review-row" key={publication.id}>
                <div className="review-row__publication">
                  <Photo initials={publication.photo} className="review-row__photo" />
                  <div className="review-row__text">
                    <h3 className="review-row__title">{publication.title}</h3>
                    <p className="review-row__location">{publication.location}</p>
                  </div>
                </div>
                <p className="review-row__organizer">{publication.organizer}</p>
                <div className="review-row__category">
                  <Badge variant={badgeVariantByCategory[publication.category] ?? 'event'}>
                    {publication.category}
                  </Badge>
                </div>
                <p className="review-row__date">
                  <span>{publication.deadlineDay}</span>
                  <span>{publication.deadlineYear}</span>
                </p>
                <p className="review-row__date">
                  <span>{publication.submittedDay}</span>
                  <span>{publication.submittedYear}</span>
                </p>
                <div className="review-row__decision">
                  <div className="review-row__actions">
                    <Button
                      variant="approve"
                      className="review-row__approve"
                      onClick={() => onApprove(publication)}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="reject"
                      className="review-row__reject"
                      onClick={() => onReject(publication)}
                    >
                      Reject
                    </Button>
                  </div>
                  <button
                    type="button"
                    className="review-row__details"
                    onClick={() => onViewDetails(publication)}
                  >
                    View details
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState message="No publications match this category." />
        )}

        <p className="review-table__footer">
          Recent applications · You can change a decision before confirming.
        </p>
      </div>
    </section>
  )
}
