export function JhotiDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-1 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-border" />
      <svg
        viewBox="0 0 64 16"
        className="h-3.5 w-14 text-primary/45"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <circle cx="32" cy="8" r="2.2" fill="currentColor" />
        <path d="M22 8c3-4 7-4 10 0-3 4-7 4-10 0Z" />
        <path d="M42 8c-3-4-7-4-10 0 3 4 7 4 10 0Z" />
        <circle cx="14" cy="8" r="1.2" fill="currentColor" />
        <circle cx="50" cy="8" r="1.2" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}