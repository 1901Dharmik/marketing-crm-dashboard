import { useState, useEffect } from "react"
import SajivanLogo from "./components/SajivanLogo"
import AuthIllustration from "./components/AuthIllustration"

const WORDS = [
  { name: "Email", gradient: "from-[#f84c30] to-[#ff7a45]" },
  { name: "SMS", gradient: "from-[#0066f5] to-[#00a6ff]" },
  { name: "WhatsApp", gradient: "from-[#10b981] to-[#059669]" },
  { name: "RCS", gradient: "from-[#c784ff] to-[#a855f7]" },
]

export default function AuthLayout({ heading, subheading, children, backLink }) {
  const [activeWordIdx, setActiveWordIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveWordIdx((prev) => (prev + 1) % WORDS.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  const currentWord = WORDS[activeWordIdx]

  return (
    <div className="flex min-h-screen w-full bg-neutral-white antialiased">
      {/* Left side */}
      <aside className="hidden lg:flex lg:w-[54%] xl:w-[56%] 2xl:w-[58%] shrink-0 h-screen sticky top-0 overflow-hidden border-r border-neutral-stroke/80 bg-white select-none relative flex-col justify-between">
        <div className="p-8 flex items-center gap-2">
          <img src="/logo.png" alt="logo" className="h-10 w-auto" />
        </div>

        <div className="px-8 xl:px-10 2xl:px-12 pt-3 xl:pt-5 max-w-[680px] xl:max-w-[780px] 2xl:max-w-[880px] w-full">
          <h1 className="text-3xl xl:text-4xl 2xl:text-5xl leading-[1.18] tracking-tight">
            AI-driven{" "}
            <span
              key={currentWord.name}
              className={`inline-block transition-all duration-500 bg-gradient-to-r ${currentWord.gradient} bg-clip-text text-transparent`}
            >
              {currentWord.name}
            </span>{" "}
            marketing
            <br />
            <span className="text-[#111827]">that works for you</span>
          </h1>
          <p className="mt-3 text-sm xl:text-[15px] leading-relaxed text-[#4b5563] max-w-xl font-normal">
            Sajivan Marketing Automation is made for small businesses with big ambitions, because great marketing doesn&apos;t need large teams or complicated tech stacks—all it needs is you.
          </p>
        </div>

        <div className="mt-auto w-full flex items-end justify-center px-0 pb-0 overflow-hidden">
          <AuthIllustration className="w-full" />
        </div>
      </aside>

      {/* Right side */}
      <main className="flex flex-1 flex-col overflow-y-auto p-6 sm:p-10">
        <div className="lg:hidden pb-4">
          <SajivanLogo className="h-7" />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {backLink}

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-balance text-neutral-text">
              {heading}
            </h1>
            {subheading && (
              <p className="text-sm leading-relaxed text-neutral-content">{subheading}</p>
            )}
          </div>

          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  )
}
