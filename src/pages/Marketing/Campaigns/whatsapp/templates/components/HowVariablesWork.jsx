import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { markdownToHtml } from "@/pages/Marketing/Campaigns/whatsapp/shared/utils"

function renderBody(body = "", variables = []) {
  return body.replace(/\{\{(\d+)\}\}/g, (m, n) => {
    const v = variables[parseInt(n, 10) - 1]
    return v?.value ?? m
  })
}

function BodyWithVariables({ text }) {
  const parts = String(text ?? "").split(/(\{\{\d+\}\})/g)
  return (
    <p className="text-sm leading-5 text-black whitespace-pre-wrap">
      {parts.map((p, i) =>
        /^\{\{\d+\}\}$/.test(p) ? (
          <span key={i} className="font-bold text-[#027A48]">
            {p}
          </span>
        ) : (
          <span key={i} dangerouslySetInnerHTML={{ __html: markdownToHtml(p) }} />
        )
      )}
    </p>
  )
}

function MiniPhone({ body }) {
  const html = markdownToHtml(renderBody(body || "", []))
  return (
    <div className="relative w-[250px] h-[516px] shrink-0">
      <div className="absolute inset-0 rounded-[38px] bg-black overflow-hidden">
        <div className="absolute inset-[2.5px] rounded-[35px] bg-[#000100] overflow-hidden">
          <div className="absolute inset-[7px] rounded-[28px] bg-[#ECE6DF] overflow-hidden">
            {/* Wallpaper */}
            <div className="absolute inset-0 opacity-30 mix-blend-overlay pointer-events-none">
              <img src="/whatsapp/pattern1.png" alt="" className="w-full h-full object-cover" />
            </div>

            {/* WA Header */}
            <div className="absolute top-0 left-0 right-0 bg-[#F2F2F2] h-[61px]">
              <div className="flex items-center pt-5 pb-1 px-2.5 h-full">
                <div className="flex items-center gap-1">
                  <img src="/whatsapp/chevronleft.svg" alt="" className="w-[6px] h-[11px]" />
                  <span className="text-[9px] text-[#646464]">6</span>
                </div>
                <div className="flex items-center gap-1 ml-3">
                  <img src="/whatsapp/perfil.svg" alt="" className="w-[19px] h-[19px] rounded-full" />
                  <span className="text-[10px] font-semibold text-[#171717]">Restaurant Name</span>
                  <img src="/whatsapp/verification.svg" alt="" className="w-[10px] h-[11px]" />
                </div>
              </div>
            </div>

            {/* Bubble */}
            <div className="absolute top-[102px] right-2">
              <div className="relative">
                <img src="/whatsapp/bubblevector.svg" alt="" className="absolute -right-[7px] top-0 w-2 h-2" />
                <div className="bg-[#E7FFDB] rounded-tl-[8px] rounded-br-[8px] rounded-bl-[8px] px-3 py-2.5 w-[200px] min-h-[170px] flex flex-col justify-between">
                  <p className="text-[12px] text-black leading-[17px] whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: html }} />
                </div>
              </div>
            </div>

            {/* Input bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-[#F2F2F2] h-[45px]">
              <div className="flex items-center gap-1.5 px-2 h-full">
                <img src="/whatsapp/iconplus.svg" alt="" className="w-[13px] h-[13px]" />
                <div className="flex-1 bg-white border border-[#C9C4BB] rounded-full h-[16px] flex items-center justify-end px-1.5">
                  <img src="/whatsapp/sendsend.svg" alt="" className="w-[16px] h-[16px]" />
                </div>
                <div className="flex gap-1.5">
                  <img src="/whatsapp/iconcamera.svg" alt="" className="w-[13px] h-[13px]" />
                  <img src="/whatsapp/iconmic.svg" alt="" className="w-[14px] h-[14px]" />
                </div>
              </div>
            </div>

            {/* Dynamic Island + Status */}
            <div className="absolute top-[14px] left-1/2 -translate-x-1/2">
              <img src="/whatsapp/dynamicisland.svg" alt="" className="w-[68px] h-[19px]" />
            </div>
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[194px] flex items-center justify-between">
              <span className="text-[10px] font-semibold text-black">9:41</span>
              <img src="/whatsapp/iconsright.svg" alt="" className="w-[46px] h-[8px]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HowVariablesWork({ open, onClose, formData = {} }) {
  const rendered = renderBody(formData.body, formData.variables)

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="!w-[758px] !max-w-[758px] !border-l-0 p-0 flex flex-col bg-white rounded-l-lg"
      >
        {/* Header */}
        <SheetHeader className="px-4 py-0 shrink-0" variant="fixed">
          <div className="flex items-center justify-between h-[74px]">
            <SheetTitle className="text-base font-semibold text-black">How variables work?</SheetTitle>
            <button
              type="button"
              onClick={onClose}
              className="size-6 flex items-center justify-center"
            >
              <img src="/whatsapp/xclose.svg" alt="" className="w-6 h-6" />
            </button>
          </div>
        </SheetHeader>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-0 flex flex-col gap-[25px]">
          {/* What are variables */}
          <div className="flex flex-col gap-1 w-full">
            <p className="text-base font-semibold text-black">What are variables?</p>
            <p className="text-sm text-[#646464] leading-5 pr-7">
              Variables are placeholders that automatically insert customer or campaign details
              into your message when it is sent.
            </p>
          </div>

          {/* Highlight note */}
          <div className="bg-[#F9FAFB] rounded-lg p-4 flex flex-col gap-5 w-full">
            <p className="text-base font-semibold text-black">How will it appear?</p>

            {/* Eg: You write */}
            <div className="flex flex-col gap-2 w-full">
              <p className="text-sm text-black">Eg: You write</p>
              <div className="w-full bg-white border border-[#D2D6DB] rounded-lg px-3.5 py-2.5 min-h-[154px]">
                <BodyWithVariables text={formData.body} />
              </div>
            </div>

            {/* Customer receives */}
            <div className="flex flex-col gap-4 w-full">
              <p className="text-sm text-black">Customer receives</p>
              <div className="flex justify-start w-full">
                <MiniPhone body={rendered} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <SheetFooter className="flex justify-end px-4 py-4 shrink-0" variant="fixed">
          <Button onClick={onClose} className="h-8 w-fit rounded-lg text-xs font-medium">
            Okay, Understood
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
