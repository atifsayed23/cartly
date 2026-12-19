export function BrandMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="6" fill="#1ea7e1" />
      <path d="M5 10.5L15.5 6H27L16.5 10.5H5Z" fill="#111317" />
      <path d="M5 18.2L15.5 13.7H27L16.5 18.2H5Z" fill="#ffffff" />
      <path d="M5 26L15.5 21.5H27L16.5 26H5Z" fill="#111317" />
    </svg>
  );
}
