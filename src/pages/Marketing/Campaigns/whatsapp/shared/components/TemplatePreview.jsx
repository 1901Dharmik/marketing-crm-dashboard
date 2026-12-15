import { markdownToHtml } from "@/pages/Marketing/Campaigns/whatsapp/shared/utils"

function BodyPreview({ body, variables }) {
  const parts = String(body ?? "").split(/(\{\{\d+\}\})/g)
  return (
    <p className="text-[14px] text-black leading-5 whitespace-pre-wrap">
      {parts.map((p, i) => {
        if (/^\{\{\d+\}\}$/.test(p)) {
          const v = variables[parseInt(p.slice(2, -2), 10) - 1]
          return (
            <span key={i} className="font-bold text-[#027A48]">
              {v?.value ?? p}
            </span>
          )
        }
        return <span key={i} dangerouslySetInnerHTML={{ __html: markdownToHtml(p) }} />
      })}
    </p>
  )
}

export default function TemplatePreview({ step = 1, formData = {} }) {
  const showMessage = step >= 2
  const showMedia = showMessage && !!formData.media?.url
  const showHeader = showMessage && !!formData.header
  const ctas = showMessage ? formData.ctas ?? [] : []

  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="relative w-[355px] h-[720px]">
        {/* Phone frame */}
        <div className="absolute inset-0 rounded-[51px] bg-black overflow-hidden">
          <div className="absolute inset-[3px] rounded-[48px] bg-[#000100] overflow-hidden">
            {/* Screen */}
            <div className="absolute inset-[10px] rounded-[39px] bg-[#ECE6DF] overflow-hidden">
              {/* Wallpaper pattern */}
              <div className="absolute inset-0 opacity-30 mix-blend-overlay pointer-events-none">
                <img
                  src="/whatsapp/pattern1.png"
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>

              {/* WhatsApp Header */}
              <div className="absolute top-0 left-0 right-0 bg-[#F2F2F2] h-[83px]">
                <div className="flex items-center pt-[27px] pb-[3px] px-3 h-full">
                  <div className="flex items-center gap-1.5">
                    <img src="/whatsapp/chevronleft.svg" alt="" className="w-[9px] h-[15px]" />
                    <span className="text-xs text-[#646464]">12</span>
                  </div>
                  <div className="flex items-center gap-1.5 ml-4">
                    <img src="/whatsapp/perfil.svg" alt="" className="w-[27px] h-[27px] rounded-full" />
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-semibold text-[#171717]">{formData.chatName ?? "Petpooja"}</span>
                      <img src="/whatsapp/verification.svg" alt="" className="w-[15px] h-[16px]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat bubble */}
              <div className="absolute top-[120px] right-3">
                <div className="relative">
                  <img src="/whatsapp/bubblevector.svg" alt="" className="absolute -right-[7px] top-0 w-2 h-2" />
                  <div className="bg-[#E7FFDB] rounded-tl-[9.7px] rounded-br-[9.7px] rounded-bl-[9.7px] pl-3 pr-3 pt-3 pb-2.5 w-[234px] flex flex-col">
                    {showMedia && (
                      <div className="rounded-lg overflow-hidden mb-2.5 w-[210px] h-[95px] shrink-0">
                        {formData.media.type === "video" ? (
                          <video src={formData.media.url} className="w-full h-full object-cover" />
                        ) : (
                          <img src={formData.media.url} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-0.5">
                      {showHeader && (
                        <p className="text-[14px] font-bold text-[#027A48] leading-5 whitespace-pre-wrap">
                          {formData.header}
                        </p>
                      )}
                      {showMessage ? (
                        <BodyPreview body={formData.body} variables={formData.variables} />
                      ) : (
                        <p className="text-[14px] text-black leading-5">
                          Your campaign message will appear here...
                        </p>
                      )}
                    </div>

                    {ctas.length > 0 && (
                      <div className="mt-2.5 flex flex-col gap-[5px]">
                        {ctas.map((cta) => (
                          <div key={cta.id} className="flex flex-col gap-[5px]">
                            <div className="border-t border-[#D2D6DB]" />
                            <p className="text-xs font-semibold text-[#039855] text-center leading-5">
                              {cta.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Input bar */}
              <div className="absolute bottom-0 left-0 right-0 bg-[#F2F2F2] h-[61px]">
                <div className="flex items-center gap-2 px-2 h-full">
                  <img src="/whatsapp/iconplus.svg" alt="" className="w-[18px] h-[18px]" />
                  <div className="flex-1 bg-white border border-[#C9C4BB] rounded-full h-[22px] flex items-center justify-end px-2">
                    <img src="/whatsapp/sendsend.svg" alt="" className="w-[23px] h-[23px]" />
                  </div>
                  <div className="flex gap-2">
                    <img src="/whatsapp/iconcamera.svg" alt="" className="w-[18px] h-[18px]" />
                    <img src="/whatsapp/iconmic.svg" alt="" className="w-[19px] h-[19px]" />
                  </div>
                </div>
              </div>

              {/* Dynamic Island */}
              <div className="absolute top-[10px] left-1/2 -translate-x-1/2">
                <img src="/whatsapp/dynamicisland.svg" alt="" className="w-[92px] h-[26px]" />
              </div>
              {/* Status bar */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[263px] flex items-center justify-between">
                <span className="text-sm font-semibold text-black">9:41</span>
                <img src="/whatsapp/iconsright.svg" alt="" className="w-[63px] h-[11px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
