import { BadgeCheck } from "lucide-react"

/**
 * Compact RCS phone thumbnail displayed inside template selection cards.
 */
export default function RcsMiniPhone({ template }) {
  const hasImage = Boolean(template?.image || template?.img || template?.media?.url)
  const imageSrc = template?.img || template?.media?.url || "/whatsapp/postformat.png"

  return (
    <div className="absolute top-[5px] left-1/2 -translate-x-1/2 w-[128px] rounded-[16px] bg-[#111318] p-[3px] select-none pointer-events-none">
      <div className="rounded-[13px] overflow-hidden bg-[#F8FAFC]">
        {/* status bar */}
        <div className="relative flex items-center justify-between bg-white px-1.5 pt-[3px]">
          <span className="text-[5px] font-semibold text-foreground">9:41</span>
          <div className="h-[4px] w-[24px] rounded-full bg-[#111318]" />
          <span className="text-[5px] text-foreground">5G</span>
        </div>

        {/* verified RCS business header */}
        <div className="flex items-center gap-1 border-b border-border bg-white px-1.5 py-1">
          <span className="flex size-[10px] shrink-0 items-center justify-center rounded-full bg-primary text-[4.5px] font-bold text-white">
            SK
          </span>
          <span className="truncate text-[5px] font-semibold text-foreground">Sajivan Kitchen</span>
          <BadgeCheck className="size-[6px] shrink-0 fill-primary text-white" />
        </div>

        {/* RCS Rich Card */}
        <div className="px-1.5 py-1.5 min-h-[72px]">
          <div className="overflow-hidden rounded-[5px] border border-border bg-white shadow-2xs">
            {hasImage && (
              <img
                src={imageSrc}
                alt=""
                className="h-[30px] w-full object-cover"
              />
            )}
            <div className="p-1">
              {template?.cardTitle && (
                <p className="truncate text-[5.5px] font-semibold text-foreground">
                  {template.cardTitle}
                </p>
              )}
              <p className="text-[5px] leading-[7px] text-neutral-content line-clamp-2">
                {template?.preview || template?.body}
              </p>
            </div>
            <div className="border-t border-border py-[2px] text-center text-[5px] font-semibold text-primary">
              {template?.actions?.[0]?.label || "Explore Offer"}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
