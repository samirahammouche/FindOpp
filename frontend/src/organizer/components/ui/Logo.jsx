/** FindOpp logo: magnifier + pin + sparkle. "light" = white version for dark backgrounds. */
export default function Logo({ variant = "dark", size = 40 }) {
  return (
    <span className={`logo logo--${variant}`}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M72.5 42.7A30 30 0 1 1 58.1 25.5" strokeWidth="9" />
        <path d="M66 74 84 92" strokeWidth="10" strokeLinecap="round" />
        <path d="M47 43 66 23" strokeWidth="7" strokeLinecap="round" />
        <path
          fill="currentColor"
          stroke="none"
          fillRule="evenodd"
          d="M40 76C33.5 67.5 27 61.5 27 51a13 13 0 0 1 26 0c0 10.5-6.5 16.5-13 25zm0-20a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"
        />
        <path
          fill="currentColor"
          stroke="none"
          d="M79 1c1.7 8.7 4.3 11.3 13 13-8.7 1.7-11.3 4.3-13 13-1.7-8.7-4.3-11.3-13-13 8.7-1.7 11.3-4.3 13-13z"
        />
      </svg>
      <span className="logo__text">FindOpp</span>
    </span>
  );
}
