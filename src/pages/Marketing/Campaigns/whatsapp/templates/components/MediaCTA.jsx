import { useState, useRef, useEffect } from "react"
import { MultiSelect } from "@/components/ui/multi-select"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Check } from "lucide-react"

const CTA_TYPES = {
  "Contact No": { label: "Contact No", placeholder: "98765 12121", prefixOptions: ["+91", "+1", "+44"], defaultPrefix: "+91" },
  "Static URL": { label: "Static URL", placeholder: "www.petpooja.com", prefixOptions: ["https://", "http://"], defaultPrefix: "https://" },
  "Dynamic URL": { label: "Dynamic URL", placeholder: "www.petpooja.com", prefixOptions: ["https://", "http://"], defaultPrefix: "https://" },
}

const CTA_OPTIONS = [
  { value: "Contact No", label: "Contact No" },
  { value: "Static URL", label: "Static URL" },
  { value: "Dynamic URL", label: "Dynamic URL" },
]

export default function MediaCTA({ formData = {}, setFormData }) {
  const fileInputRef = useRef(null)
  const [mediaPreview, setMediaPreview] = useState(null)
  const [mediaType, setMediaType] = useState(null)
  const [fileInfo, setFileInfo] = useState(null)

  const ctas = formData.ctas ?? []
  const set = (patch) => setFormData((prev) => ({ ...prev, ...patch }))

  const handleFile = (file) => {
    if (!file) return
    const isImage = file.type.startsWith("image/")
    const isVideo = file.type.startsWith("video/")
    if (!isImage && !isVideo) return
    setMediaType(isImage ? "image" : "video")
    setFileInfo({ name: file.name, size: file.size })
    const reader = new FileReader()
    reader.onload = (e) => {
      setMediaPreview(e.target.result)
      set({ media: { file, url: e.target.result, type: isImage ? "image" : "video" } })
    }
    reader.readAsDataURL(file)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1048576).toFixed(1)} MB`
  }

  const updateCTA = (id, patch) =>
    set({ ctas: ctas.map((c) => (c.id === id ? { ...c, ...patch } : c)) })

  return (
    <div className="flex flex-col gap-[30px]">
      <h2 className="text-xl font-semibold text-black">Media &amp; CTA</h2>

      <div className="flex flex-col gap-6 w-full">
        {/* Upload Media */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-sm font-semibold text-black">Upload Media</label>

          {fileInfo ? (
            <div className="w-full bg-white border border-[#D2D6DB] rounded-[12px] p-3">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className="size-[50px] rounded-[5.7px] overflow-hidden bg-white shrink-0">
                    {mediaPreview ? (
                      <img src={mediaPreview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#F9FAFB]" />
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm text-black">{fileInfo.name}</p>
                    <p className="text-xs text-[#646464]">{formatSize(fileInfo.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setFileInfo(null); setMediaPreview(null); setMediaType(null); set({ media: null }) }}
                  className="size-[34px] flex items-center justify-center bg-white border border-[#D2D6DB] rounded-lg hover:bg-gray-50"
                >
                  <img src="/whatsapp/delete.svg" alt="" className="size-5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-white border-2 border-dashed border-[#D2D6DB] rounded-lg p-4 flex flex-col items-center gap-4 hover:bg-gray-50 transition-colors"
            >
              <div className="bg-[#F9FAFB] p-2 rounded-full">
                <img src="/whatsapp/upload01.svg" alt="" className="size-6" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-semibold text-black">Drag &amp; drop or</span>
                  <span className="text-sm font-semibold text-black border-b border-black">browse</span>
                </div>
                <p className="text-xs text-[#646464] text-center leading-5">
                  Choose an image (png, jpg, gif) or video (mp4) in 16:9 aspect ratio
                  <br />
                  Max 10MB (Images), 20MB (Videos)
                </p>
              </div>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,video/mp4"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = "" }}
          />
        </div>

        {/* Call to Action */}
        <div className="flex flex-col gap-4 w-full">
          <div className="flex flex-col gap-1.5 w-full">
            <label className="flex items-start text-sm font-semibold text-black">
              Call to Action (Max. 2)
            </label>
            <MultiSelect
              options={CTA_OPTIONS}
              value={ctas.map((c) => c.type)}
              onValueChange={(val) => {
                if (val.length > 2) return
                const next = val.map((type) => {
                  const existing = ctas.find((c) => c.type === type)
                  const meta = CTA_TYPES[type]
                  if (existing) return existing
                  return {
                    id: crypto.randomUUID(),
                    type,
                    label: meta.label,
                    prefix: meta.defaultPrefix,
                    value: "",
                  }
                })
                set({ ctas: next })
              }}
              placeholder="Select CTA"
              maxDisplayCount={2}
            />
          </div>

          {/* Per-CTA config cards */}
          {ctas.map((cta, i) => {
            const meta = CTA_TYPES[cta.type]
            return (
              <div key={cta.id} className="w-full bg-white rounded-lg p-4 flex flex-col gap-6">
                <div className="flex items-center gap-2">
                  <div className="size-[22px] rounded-full bg-[#DEE2E5] flex items-center justify-center">
                    <span className="text-sm font-semibold text-black">{i + 1}</span>
                  </div>
                  <p className="text-sm font-semibold text-black">{cta.type}</p>
                </div>

                <div className="flex items-center gap-3 w-full">
                  {/* Label */}
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-black">Label</label>
                    <Input
                      value={cta.label}
                      onChange={(e) => updateCTA(cta.id, { label: e.target.value })}
                      placeholder={cta.type === "Contact No" ? "Call Now" : "Visit Link"}
                      className="h-[34px] rounded-[7px] border-[#D2D6DB] bg-white text-sm"
                    />
                  </div>

                  {/* Value */}
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-black">Value</label>
                    <div className="flex items-center h-[34px] w-full bg-white border border-[#D2D6DB] rounded-[7px] overflow-hidden">
                      <div className="relative flex items-center h-full px-3 border-r border-[#D2D6DB] bg-white shrink-0">
                        <Select
                          value={cta.prefix}
                          onValueChange={(val) => updateCTA(cta.id, { prefix: val })}
                        >
                          <SelectTrigger className="h-5 border-none bg-transparent p-0 shadow-none text-xs text-[#212121] focus:ring-0 gap-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {meta.prefixOptions.map((p) => (
                              <SelectItem key={p} value={p} className="text-xs">
                                {p}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <input
                        value={cta.value}
                        onChange={(e) => updateCTA(cta.id, { value: e.target.value })}
                        placeholder={meta.placeholder}
                        className="flex-1 h-full px-3 text-sm text-black bg-transparent outline-none placeholder:text-[#979797]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}