import './Photo.css'

export default function Photo({ initials, size = 56, className = '' }) {
  const variant = String(initials ?? '').toLowerCase()
  return (
    <span
      className={`ui-photo ui-photo--${variant} ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-hidden="true"
    />
  )
}
