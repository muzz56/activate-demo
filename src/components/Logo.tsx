export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#20245A" />
      <path d="M19 42a9 9 0 0 1 1.6-17.9A12 12 0 0 1 44 26a8 8 0 0 1 1 16Z" fill="#B9A7FF" />
      <path d="M33 29l-6 9h5l-2 7 7-10h-5l1-6Z" fill="#FFC857" />
    </svg>
  );
}
