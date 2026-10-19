export function Emblem({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 72" className={className} aria-hidden="true">
      <path d="M32 2 60 12v22c0 18-12 30-28 36C16 64 4 52 4 34V12L32 2Z" className="fill-olive stroke-primary" strokeWidth="3" />
      <path d="M32 14 48 20v13c0 10-7 18-16 22-9-4-16-12-16-22V20l16-6Z" className="fill-navy" />
      <path d="m32 22 3.5 7.5 8 .8-6 5.4 1.8 8L32 39.5 24.7 43.7l1.8-8-6-5.4 8-.8L32 22Z" className="fill-primary" />
    </svg>
  );
}
