const PATHS = {
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  calendar: 'M4 7h16v13H4z M4 11h16 M8 3v4 M16 3v4',
  money: 'M12 3v18 M16 7.5c0-1.4-1.8-2.5-4-2.5s-4 1.1-4 2.5 1.8 2.3 4 2.5 4 1.1 4 2.5-1.8 2.5-4 2.5-4-1.1-4-2.5',
  bookmark: 'M6 4h12v17l-6-4-6 4z',
  share: 'M4 12v7h16v-7 M12 15V3 M8 7l4-4 4 4',
  arrow: 'M7 17L17 7 M8 7h9v9',
  back: 'M19 12H5 M11 6l-6 6 6 6',
  check: 'M5 13l4 4L19 7',
  chevron: 'M6 9l6 6 6-6',
};

export default function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}