import { useEffect, useMemo, useState } from "react"
import { Check, Code2, Copy, Download, Eye, FileText, Monitor, Smartphone } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { generateReactEmailJsx, substituteVariables } from "../emailModel"
import { compileReactEmail } from "../compileReactEmail"
import { useEmailBuilderStore } from "../useEmailBuilderStore"

export default function PreviewExportModal({ open, onOpenChange, variables }) {
  const doc = useEmailBuilderStore((s) => s.doc)
  const sampleVars = useEmailBuilderStore((s) => s.sampleVars)
  const setSampleVar = useEmailBuilderStore((s) => s.setSampleVar)

  const [tab, setTab] = useState("visual") // visual | jsx | html | text
  const [device, setDevice] = useState("desktop")
  const [substitute, setSubstitute] = useState(true)
  const [compiled, setCompiled] = useState({ html: "", text: "" })
  const [copiedKey, setCopiedKey] = useState("")

  const jsxSource = useMemo(() => generateReactEmailJsx(doc), [doc])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    compileReactEmail(doc, { substitute, sampleVars }).then((res) => {
      if (!cancelled) setCompiled(res)
    })
    return () => {
      cancelled = true
    }
  }, [open, doc, substitute, sampleVars])

  const htmlSizeKb = (new Blob([compiled.html || ""]).size / 1024).toFixed(1)

  const resolvedSubject = substitute
    ? substituteVariables(doc?.subject || "", sampleVars)
    : doc?.subject || ""
  const resolvedPreview = substitute
    ? substituteVariables(doc?.previewText || "", sampleVars)
    : doc?.previewText || ""

  const handleCopy = async (key, content) => {
    await navigator.clipboard.writeText(content)
    setCopiedKey(key)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopiedKey(""), 1600)
  }

  const handleDownload = (ext, content, mime) => {
    const slug = String(doc?.name || "email-template")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${slug || "template"}.${ext}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success(`Downloaded .${ext}`)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[88vh] w-[94vw] max-w-[1080px] sm:max-w-[1080px] flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 pr-12">
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">
              React Email Preview &amp; Export
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-content">
              Compiled directly via @react-email/render · HTML size: {htmlSizeKb} KB
            </DialogDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Tabs */}
            <div className="flex items-center rounded-lg border border-border bg-neutral-background p-0.5">
              {[
                { id: "visual", label: "Preview", icon: Eye },
                { id: "jsx", label: "React Email JSX", icon: Code2 },
                { id: "html", label: "HTML", icon: Code2 },
                { id: "text", label: "Plain Text", icon: FileText },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    tab === id
                      ? "bg-card text-primary shadow-2xs"
                      : "text-neutral-content hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {tab === "visual" && (
              <div className="flex items-center rounded-lg border border-border bg-neutral-background p-0.5">
                <button
                  type="button"
                  aria-label="Desktop preview"
                  onClick={() => setDevice("desktop")}
                  className={`rounded-md p-1.5 cursor-pointer ${
                    device === "desktop" ? "bg-card text-primary shadow-2xs" : "text-neutral-content"
                  }`}
                >
                  <Monitor className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mobile preview"
                  onClick={() => setDevice("mobile")}
                  className={`rounded-md p-1.5 cursor-pointer ${
                    device === "mobile" ? "bg-card text-primary shadow-2xs" : "text-neutral-content"
                  }`}
                >
                  <Smartphone className="size-3.5" />
                </button>
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Main Preview / Code Surface */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F3F4F6]">
            {tab === "visual" && (
              <>
                {/* Inbox Envelope Header */}
                <div className="shrink-0 border-b border-border bg-card px-5 py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-neutral-content">Subject:</span>
                    <span className="font-semibold text-foreground">
                      {resolvedSubject || "(No subject)"}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="font-medium text-neutral-content">Preview:</span>
                    <span className="text-neutral-content">
                      {resolvedPreview || "(No preview text)"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 justify-center overflow-auto p-5">
                  <iframe
                    title="Compiled React Email Preview"
                    srcDoc={compiled.html}
                    style={{
                      width: device === "mobile" ? "390px" : "660px",
                      minHeight: "100%",
                    }}
                    className="rounded-xl border border-border bg-white shadow-sm transition-all"
                  />
                </div>
              </>
            )}

            {tab !== "visual" && (
              <div className="flex flex-1 flex-col overflow-hidden bg-[#0F172A] text-slate-100">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
                  <span className="font-mono text-xs text-slate-400">
                    {tab === "jsx"
                      ? "@react-email/components · Template.jsx"
                      : tab === "html"
                        ? `@react-email/render · Compiled HTML (${htmlSizeKb} KB)`
                        : "@react-email/render · Plain Text"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-7 gap-1.5 text-xs"
                      onClick={() =>
                        handleCopy(
                          tab,
                          tab === "jsx"
                            ? jsxSource
                            : tab === "html"
                              ? compiled.html
                              : compiled.text
                        )
                      }
                    >
                      {copiedKey === tab ? (
                        <Check className="size-3.5 text-success-content" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      Copy
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-7 gap-1.5 text-xs"
                      onClick={() =>
                        handleDownload(
                          tab === "jsx" ? "jsx" : tab === "html" ? "html" : "txt",
                          tab === "jsx"
                            ? jsxSource
                            : tab === "html"
                              ? compiled.html
                              : compiled.text,
                          tab === "html"
                            ? "text/html;charset=utf-8"
                            : "text/plain;charset=utf-8"
                        )
                      }
                    >
                      <Download className="size-3.5" />
                      Download
                    </Button>
                  </div>
                </div>
                <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-5 text-slate-100">
                  {tab === "jsx"
                    ? jsxSource
                    : tab === "html"
                      ? compiled.html
                      : compiled.text}
                </pre>
              </div>
            )}
          </div>

          {/* Right Variable Substitution Sidebar */}
          {tab === "visual" && (
            <div className="hidden w-[250px] shrink-0 flex-col border-l border-border bg-card p-4 md:flex">
              <div className="flex items-center justify-between pb-3">
                <span className="text-xs font-semibold text-foreground">Fill variables</span>
                <Switch
                  checked={substitute}
                  onCheckedChange={setSubstitute}
                  aria-label="Substitute sample variables"
                />
              </div>
              <div className="flex-1 space-y-2.5 overflow-y-auto border-t border-border pt-3">
                {variables.length === 0 ? (
                  <p className="text-xs text-neutral-content">
                    No variables found in this template.
                  </p>
                ) : (
                  variables.map((v) => (
                    <div key={v.key} className="space-y-1">
                      <label className="block font-mono text-[11px] font-medium text-primary">
                        {v.token}
                      </label>
                      <Input
                        value={sampleVars[v.key] || ""}
                        onChange={(e) => setSampleVar(v.key, e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
