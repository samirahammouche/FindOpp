import './Badge.css'

const labelByVariant = {
  hackathon: 'Hackathon',
  scholarship: 'Scholarship',
  event: 'Event',
  pending: 'Pending',
  approved: 'Approved',
  draft: 'Draft',
  rejected: 'Rejected',
}

export default function Badge({ variant = 'draft', children, className = '' }) {
  return (
    <span className={`ui-badge ui-badge--${variant} ${className}`}>
      {children ?? labelByVariant[variant]}
    </span>
  )
}
