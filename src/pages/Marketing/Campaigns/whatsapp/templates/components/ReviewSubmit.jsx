import { markdownToHtml } from "@/pages/Marketing/Campaigns/whatsapp/shared/utils"

const CATEGORY_LABEL = {
  UTILITY: "Utility",
  MARKETING: "Marketing",
  AUTHENTICATION: "Authentication",
}

const TYPE_LABEL = {
  "no-offer": "No offer",
  offer: "Offer",
  alert: "Alert",
}

function Card({ label, children }) {
  return (
    <div className="w-full bg-white rounded-lg px-4 py-3">
      <div className={children ? "flex flex-col gap-4" : "flex items-center"}>
        {label && <p className="text-sm text-black leading-5">{label}</p>}
        {children}
      </div>
    </div>
  )
}

function MessageBody({ body = "", variables = [] }) {
  const parts = String(body).split(/(\{\{\d+\}\})/g)
  return (
    <div className="text-sm leading-5 text-black whitespace-pre-wrap">
      {parts.map((p, i) => {
        if (/^\{\{\d+\}\}$/.test(p)) {
          const v = variables[parseInt(p.slice(2, -2), 10) - 1]
          return (
            <span key={i} className="font-bold">
              {v?.value ?? p}
            </span>
          )
        }
        return <span key={i} dangerouslySetInnerHTML={{ __html: markdownToHtml(p) }} />
      })}
    </div>
  )
}

function formatSize(bytes) {
  if (!bytes) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

export default function ReviewSubmit({ formData = {} }) {
  const media = formData.media
  const mediaName = media?.file?.name ?? "img1.png"
  const mediaSize = media?.file ? formatSize(media.file.size) : "2.1MB"
  const ctas = formData.ctas ?? []

  return (
    <div className="flex flex-col gap-[24px]">
      <h2 className="text-xl font-semibold text-black">Review &amp; Submit</h2>

      <div className="flex flex-col gap-6 w-full">
        {/* Template Name */}
        <Card label="Template Name">
          <p className="text-base font-semibold text-black leading-6">
            {formData.display_name}
          </p>
        </Card>

        {/* Category */}
        <Card label="Category">
          <p className="text-base font-semibold text-black leading-6">
            {CATEGORY_LABEL[formData.template_category] ??
              formData.template_category ??
              "—"}
          </p>
        </Card>

        {/* Message */}
        <div className="w-full bg-white rounded-lg px-4 py-3">
          <div className="flex flex-col gap-4 w-full">
            <p className="text-sm text-black leading-5">Message</p>
            <MessageBody body={formData.body} variables={formData.variables} />
          </div>
        </div>

        {/* Media */}
        <div className="w-full bg-white rounded-lg px-4 py-3">
          <div className="flex flex-col gap-4 w-full">
            <p className="text-sm text-black leading-5">Media</p>
            <div className="flex items-center gap-3">
              <div className="size-[50px] rounded-[5.7px] overflow-hidden bg-white shrink-0">
                {media?.url ? (
                  media.type === "video" ? (
                    <video src={media.url} className="w-full h-full object-cover" />
                  ) : (
                    <img src={media.url} alt="" className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="w-full h-full bg-[#F9FAFB]" />
                )}
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm text-black">{mediaName}</p>
                <p className="text-xs text-[#646464]">{mediaSize}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <Card label="Call to Action">
          {ctas.length > 0 ? (
            <p className="text-base font-semibold text-black leading-6">
              {ctas.map((c) => c.label).join(", ")}
            </p>
          ) : (
            <p className="text-base font-semibold text-black leading-6">—</p>
          )}
        </Card>
      </div>
    </div>
  )
}
