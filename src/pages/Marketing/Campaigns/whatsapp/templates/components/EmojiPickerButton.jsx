import { useState } from "react"
import EmojiPickerLib from "emoji-picker-react"
import { Smile } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export default function EmojiPickerButton({ onEmojiSelect }) {
  const [open, setOpen] = useState(false)

  const handleEmoji = (emojiData) => {
    const emoji = emojiData?.emoji || emojiData?.native || ""
    if (emoji) {
      onEmojiSelect(emoji)
    }
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseDown={(e) => {
            // Prevent editor from losing selection before popover opens
            e.preventDefault()
          }}
          className={`size-[34px] flex items-center justify-center bg-white border border-[#D2D6DB] rounded-lg hover:bg-gray-50 transition-colors ${
            open ? "border-[#3A84EC] bg-[#EEF5FF] text-[#3A84EC]" : "text-black"
          }`}
          title="Add emoji"
        >
          <Smile className="w-4 h-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={6}
        className="w-auto p-0 border-none shadow-2xl rounded-2xl bg-transparent overflow-hidden z-50"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <EmojiPickerLib
          onEmojiClick={handleEmoji}
          autoFocusSearch={false}
          width={320}
          height={380}
          lazyLoadEmojis
          searchPlaceHolder="Search emoji..."
        />
      </PopoverContent>
    </Popover>
  )
}