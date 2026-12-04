import { useMemo, useState } from 'react'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { SelectField, SearchField } from '../ui/Input.jsx'
import { IconBlob } from '../ui/Icon.jsx'
import PageTitle from '../ui/PageTitle.jsx'
import './OrganizersToVerify.css'

const typeOptions = ['Type: all', 'Company', 'NGO', 'Club']
const sortOptions = ['Most recent', 'Oldest', 'Name A–Z']

export default function OrganizersToVerify({ organizers, onApprove, onReject }) {
  const [type, setType] = useState('Type: all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Most recent')

  const visibleOrganizers = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = organizers.filter((organizer) => {
      const matchesType = type === 'Type: all' || organizer.type === type
      const matchesQuery =
        !term ||
        [organizer.name, organizer.email, organizer.city, organizer.type].some((value) =>
          value.toLowerCase().includes(term),
        )
      return matchesType && matchesQuery
    })

    if (sort === 'Oldest') return [...filtered].reverse()
    if (sort === 'Name A–Z') return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    return filtered
  }, [organizers, type, query, sort])

  return (
    <section id="verify-organizers" className="admin-section verify-section" aria-labelledby="verify-heading">
      <PageTitle
        className="verify-section__title"
        text="Organizers to"
        italic="verify"
        subtitle="Review the profile and supporting document before approving an account."
      />
      <span id="verify-heading" className="visually-hidden">
        Organizers to verify
      </span>

      <div className="verify-filters">
        <SelectField
          label="Filter organizers by type"
          options={typeOptions}
          value={type}
          onChange={(event) => setType(event.target.value)}
        />
        <SearchField
          label="Search organizers"
          placeholder="Search organizers…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <SelectField
          label="Sort organizers"
          options={sortOptions}
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        />
      </div>

      {visibleOrganizers.length ? (
        <div className="verify-cards">
          {visibleOrganizers.map((organizer) => (
            <article className="verify-card admin-card" key={organizer.id}>
              <IconBlob icon={organizer.icon} color={organizer.blob} size={56} iconSize={28} />
              <h3 className="verify-card__name">{organizer.name}</h3>
              <Badge variant="type" className="verify-card__type">
                {organizer.type}
              </Badge>
              <p className="verify-card__meta">
                {organizer.city} · Submitted on {organizer.submittedOn}
              </p>
              <p className="verify-card__email">{organizer.email}</p>
              <a
                className="verify-card__document"
                href={organizer.documentUrl}
                target="_blank"
                rel="noreferrer"
              >
                View document ↗
              </a>
              <div className="verify-card__actions">
                <Button
                  variant="approve"
                  className="verify-card__button"
                  onClick={() => onApprove(organizer)}
                >
                  Approve
                </Button>
                <Button
                  variant="reject"
                  className="verify-card__button"
                  onClick={() => onReject(organizer)}
                >
                  Reject
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="verify-empty admin-card">
          <EmptyState message="No organizers match these filters." />
        </div>
      )}

      <p className="verify-footnote">
        Check for a readable document, an official contact and a consistent profile.
      </p>
    </section>
  )
}
