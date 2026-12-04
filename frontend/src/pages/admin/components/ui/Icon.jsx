import './Icon.css'

const shapes = {
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5A2.5 2.5 0 0 0 9.5 4H4.5v14h5a2.5 2.5 0 0 1 2.5 2.5z" />
      <path d="M12 6.5A2.5 2.5 0 0 1 14.5 4h5v14h-5a2.5 2.5 0 0 0-2.5 2.5z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="3" />
      <path d="M7.5 3.5v4M16.5 3.5v4M3.5 10.5h17" />
      <path d="M8 14.5h2M14 14.5h2" />
    </>
  ),
  medal: (
    <>
      <circle cx="12" cy="14.5" r="6" />
      <path d="m8.5 9-2-5.5h4L12 7M15.5 9l2-5.5h-4L12 7" />
      <path d="m12 12 1 2 2 .3-1.5 1.4.4 2.1L12 16.8l-1.9 1 .4-2.1L9 14.3l2-.3z" />
    </>
  ),
  cap: (
    <>
      <path d="m2.8 9.2 9.2-4.5 9.2 4.5-9.2 4.5z" />
      <path d="M6.5 11.3v4.4c0 1.6 2.5 2.8 5.5 2.8s5.5-1.2 5.5-2.8v-4.4M21.2 9.2v5.2" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9z" />
    </>
  ),
  puzzle: (
    <>
      <path d="M10 4.5h4v2.2a2 2 0 1 0 4 0V4.5h2.5v4.8h-2.2a2 2 0 1 0 0 4h2.2v6.2H14v-2.2a2 2 0 1 0-4 0v2.2H5.5v-6h2.2a2 2 0 1 0 0-4H5.5V4.5z" />
    </>
  ),
  bell: (
    <>
      <path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle cx="9" cy="7" r="2.2" />
      <circle cx="15" cy="12" r="2.2" />
      <circle cx="8" cy="17" r="2.2" />
    </>
  ),
  code: (
    <>
      <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 5 5" />
    </>
  ),
  chevron: (
    <>
      <path d="m6 9 6 6 6-6" />
    </>
  ),
  'arrow-right': (
    <>
      <path d="M4 12h15M14 7l5 5-5 5" />
    </>
  ),
  'arrow-up-right': (
    <>
      <path d="M7 17 17 7M9 7h8v8" />
    </>
  ),
}

export function Icon({ name, size = 20, tone = 'navy', className = '' }) {
  return (
    <svg
      className={`ui-icon ui-icon--${tone} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shapes[name] ?? shapes.book}
    </svg>
  )
}

export function IconBlob({
  icon,
  color = 'blue',
  size = 25,
  iconSize,
  tone = 'navy',
  onDark = false,
  className = '',
}) {
  const computedIconSize = iconSize ?? Math.round(size * 0.56)
  return (
    <span
      className={`icon-blob icon-blob--${color} ${onDark ? 'icon-blob--on-dark' : ''} ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-hidden="true"
    >
      <Icon name={icon} size={computedIconSize} tone={tone} />
    </span>
  )
}
