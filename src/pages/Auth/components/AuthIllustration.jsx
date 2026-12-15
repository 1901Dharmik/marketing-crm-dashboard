export default function AuthIllustration({ className = "w-full" }) {
  return (
    <div className={`relative flex items-end justify-center select-none w-full overflow-hidden ${className}`}>
      <div className="relative w-full flex items-end justify-center">
        <img
          src="/banner-background.png"
          alt="Banner Illustration"
          className="w-full min-w-full h-auto max-h-[52vh] xl:max-h-[58vh] 2xl:max-h-[62vh] object-contain object-bottom pointer-events-none drop-shadow-xs transform scale-[1.03] origin-bottom"
        />
      </div>
    </div>
  )
}
