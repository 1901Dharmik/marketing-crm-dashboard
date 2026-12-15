import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { renderRcsMessage } from "../rcsUtils"
import RcsPhonePreview from "./RcsPhonePreview"

function BodyWithTokens({ text = "" }) {
  const parts = String(text).split(/(\{\{\d+\}\})/g)
  return (
    <p className="text-sm leading-6 text-foreground whitespace-pre-wrap">
      {parts.map((p, i) =>
        /^\{\{\d+\}\}$/.test(p) ? (
          <span key={i} className="font-semibold text-primary">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </p>
  )
}

export default function RcsHowVariablesWork({ open, onClose, formData = {} }) {
  const rendered = renderRcsMessage(formData.body, formData.variables)

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="!w-[720px] !max-w-[95vw] p-0 flex flex-col bg-card"
      >
        <SheetHeader className="border-b border-border px-5 py-4 shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-base font-semibold text-foreground">
              How RCS variables work
            </SheetTitle>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close variables guide"
              onClick={onClose}
            >
              <X className="size-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">What are variables?</h3>
            <p className="text-sm text-neutral-content leading-5">
              Variables like <code className="font-mono text-primary">{"{{1}}"}</code> automatically
              populate each recipient&apos;s name, order ID, or offer value when your RCS campaign is delivered.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-neutral-background p-4 space-y-5">
            <p className="text-sm font-semibold text-foreground">Live example</p>

            <div className="space-y-2">
              <p className="text-xs font-medium text-neutral-content">Template you write</p>
              <div className="rounded-lg border border-border bg-card p-3.5">
                <BodyWithTokens text={formData.body} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-neutral-content">Customer receives in Google Messages</p>
              <div className="flex justify-center py-2">
                <div className="h-[380px] w-[200px] flex items-center justify-center overflow-hidden">
                  <div className="scale-[0.52] origin-center">
                    <RcsPhonePreview
                      format={formData.format || "rich_card"}
                      cardTitle={formData.cardTitle}
                      body={rendered}
                      media={formData.media}
                      actions={formData.actions}
                      quickReplies={formData.quickReplies}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <SheetFooter className="border-t border-border px-5 py-3.5 shrink-0 flex justify-end">
          <Button size="sm" onClick={onClose}>
            Got it
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
