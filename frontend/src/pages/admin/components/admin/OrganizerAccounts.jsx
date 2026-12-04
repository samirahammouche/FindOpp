import { useMemo, useState } from 'react'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { IconBlob } from '../ui/Icon.jsx'
import { SearchField, SelectField } from '../ui/Input.jsx'
import PageTitle from '../ui/PageTitle.jsx'
import './OrganizerAccounts.css'

const statusOptions = ['Status: all', 'Pending', 'Approved', 'Rejected']
const typeOptions = ['Type: all', 'Company', 'NGO', 'Club']

const badgeVariantByStatus = {
  Pending: 'pending',
  Approved: 'approved',
  Rejected: 'rejected',
}

export default function OrganizerAccounts({ organizers, onOpen }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Status: all')
  const [type, setType] = useState('Type: all')

  const visibleOrganizers = useMemo(() => {
    const term = query.trim().toLowerCase()
    return organizers.filter((organizer) => {
      const matchesStatus = status === 'Status: all' || organizer.decision === status.toLowerCase()
      const matchesType = type === 'Type: all' || organizer.type === type
      const matchesQuery =
        !term ||
        [organizer.name, organizer.city, organizer.type, organizer.email].some((value) =>
          value.toLowerCase().includes(term),
        )
      return matchesStatus && matchesType && matchesQuery
    })
  }, [organizers, query, status, type])

  return (
    <section id="organizer-accounts" className="admin-section accounts-section" aria-labelledby="accounts-heading">
      <PageTitle
        className="accounts-section__title"
        text="Organizer"
        italic="accounts"
        subtitle="Manage accounts for organizations that publish on FindOpp."
      />
      <span id="accounts-heading" className="visually-hidden">
        Organizer accounts
      </span>

      <div className="accounts-filters">
        <SearchField
          label="Search accounts"
          placeholder="Search accounts…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <SelectField
          label="Filter accounts by status"
          options={statusOptions}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        />
        <SelectField
          label="Filter accounts by type"
          options={typeOptions}
          value={type}
          onChange={(event) => setType(event.target.value)}
        />
      </div>

      <div className="accounts-table admin-card">
        <div className="accounts-table__header" aria-hidden="true">
          <span>Organization</span>
          <span>Type</span>
          <span>City</span>
          <span>Status</span>
          <span>Action</span>
        </div>

        {visibleOrganizers.length ? (
          <div className="accounts-table__body">
            {visibleOrganizers.map((organizer) => {
              const accountStatus =
                organizer.decision.charAt(0).toUpperCase() + organizer.decision.slice(1)
              return (
                <article className="accounts-row" key={organizer.id}>
                  <div className="accounts-row__org">
                    <IconBlob
                      icon={organizer.icon}
                      color={organizer.blob}
                      size={34}
                      iconSize={18}
                      className="accounts-row__icon"
                    />
                    <h3 className="accounts-row__name">{organizer.name}</h3>
                  </div>
                  <p className="accounts-row__type">{organizer.type}</p>
                  <p className="accounts-row__city">{organizer.city}</p>
                  <div className="accounts-row__badge-wrapper">
                    <Badge
                      variant={badgeVariantByStatus[accountStatus] ?? 'pending'}
                      className="accounts-row__badge"
                    >
                      {accountStatus}
                    </Badge>
                  </div>
                  <Button variant="soft" className="accounts-row__open" onClick={() => onOpen(organizer)}>
                    Open
                  </Button>
                </article>
              )
            })}
          </div>
        ) : (
          <EmptyState message="No accounts match these filters." />
        )}
      </div>
    </section>
  )
}
