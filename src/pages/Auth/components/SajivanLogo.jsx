export default function SajivanLogo({ className = "h-8 w-auto", light = false }) {
  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary">
        <svg viewBox="0 0 24 24" fill="none" className="size-4 text-white" aria-hidden="true">
          <path d="M12 2L3 7V17L12 22L21 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
      </div>
      <span className={`text-lg font-semibold tracking-tight ${light ? "text-white" : "text-neutral-text"}`}>
        Sajivan
      </span>
    </div>
  )
}
