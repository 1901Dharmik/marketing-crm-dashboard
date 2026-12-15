import {
  AlertTriangle,
  ArrowLeft,
  Braces,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileText,
  History,
  ListChecks,
  Monitor,
  Play,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Undo2,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { generateReactEmailJsx } from "../emailModel"
import { compileReactEmail } from "../compileReactEmail"
import { useEmailBuilderStore } from "../useEmailBuilderStore"

const ZOOM_OPTIONS = [75, 90, 100, 125]

function downloadFile(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function BuilderTopBar({
  device,
  onDeviceChange,
  zoom,
  onZoomChange,
  variables,
  preSendIssues,
  isDirty,
  onOpenPreview,
  onBack,
}) {
  const doc = useEmailBuilderStore((s) => s.doc)
  const past = useEmailBuilderStore((s) => s.past)
  const future = useEmailBuilderStore((s) => s.future)
  const versions = useEmailBuilderStore((s) => s.versions)
  const sampleVars = useEmailBuilderStore((s) => s.sampleVars)
  const updateDocMeta = useEmailBuilderStore((s) => s.updateDocMeta)
  const undo = useEmailBuilderStore((s) => s.undo)
  const redo = useEmailBuilderStore((s) => s.redo)
  const setSampleVar = useEmailBuilderStore((s) => s.setSampleVar)
  const saveCurrentTemplate = useEmailBuilderStore((s) => s.saveCurrentTemplate)
  const restoreVersion = useEmailBuilderStore((s) => s.restoreVersion)

  const slug = String(doc?.name || "email-template")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")

  const handleSave = () => {
    saveCurrentTemplate("Manual save")
    toast.success(`"${doc?.name || "Template"}" saved`)
  }

  const handleCopyJsx = async () => {
    const jsx = generateReactEmailJsx(doc)
    await navigator.clipboard.writeText(jsx)
    toast.success("React Email JSX copied to clipboard")
  }

  const handleDownloadJsx = () => {
    const jsx = generateReactEmailJsx(doc)
    downloadFile(`${slug || "template"}.jsx`, jsx, "text/javascript;charset=utf-8")
    toast.success("React Email .jsx downloaded")
  }

  const handleCopyHtml = async () => {
    const { html } = await compileReactEmail(doc, { substitute: false })
    await navigator.clipboard.writeText(html)
    toast.success("Compiled React Email HTML copied")
  }

  const handleDownloadHtml = async () => {
    const { html } = await compileReactEmail(doc, { substitute: false })
    downloadFile(`${slug || "template"}.html`, html, "text/html;charset=utf-8")
    toast.success("Compiled .html downloaded")
  }

  const handleCopyPlainText = async () => {
    const { text } = await compileReactEmail(doc, { substitute: false })
    await navigator.clipboard.writeText(text)
    toast.success("Plain text email copied")
  }

  return (
    <header className="flex h-[54px] shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3">
      {/* Left: Back + Editable Title + Status */}
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Back to email templates"
          onClick={onBack}
          className="shrink-0 text-foreground"
        >
          <ArrowLeft className="size-4" />
        </Button>

        <Input
          aria-label="Template name"
          value={doc?.name || ""}
          onChange={(e) => updateDocMeta({ name: e.target.value })}
          className="h-9 w-[200px] border-border bg-card text-sm font-semibold text-foreground shadow-none sm:w-[224px]"
        />

        <span className="hidden whitespace-nowrap text-xs text-neutral-content md:inline">
          {doc?.type || "Marketing"} · {isDirty ? "Unsaved" : "Saved"}
        </span>
      </div>

      {/* Center: Undo / Redo + Device Switch + Zoom */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Undo"
            disabled={past.length === 0}
            onClick={undo}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Redo"
            disabled={future.length === 0}
            onClick={redo}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="size-4" />
          </Button>
        </div>

        <div className="h-5 w-px bg-border" />

        <div className="flex items-center rounded-lg border border-border bg-neutral-background p-0.5">
          <button
            type="button"
            aria-label="Desktop preview width"
            aria-pressed={device === "desktop"}
            onClick={() => onDeviceChange("desktop")}
            className={`flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
              device === "desktop"
                ? "bg-card text-foreground shadow-2xs"
                : "text-neutral-content hover:text-foreground"
            }`}
          >
            <Monitor className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Mobile preview width"
            aria-pressed={device === "mobile"}
            onClick={() => onDeviceChange("mobile")}
            className={`flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
              device === "mobile"
                ? "bg-card text-foreground shadow-2xs"
                : "text-neutral-content hover:text-foreground"
            }`}
          >
            <Smartphone className="size-4" />
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 px-2 text-xs font-medium tabular-nums text-foreground"
            >
              {zoom}%
              <ChevronDown className="size-3.5 text-neutral-content" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center">
            {ZOOM_OPTIONS.map((z) => (
              <DropdownMenuItem key={z} onSelect={() => onZoomChange(z)}>
                {z}%
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Right: Variables + History + Checks + Preview + Export + Save */}
      <div className="flex items-center gap-1.5">
        {/* Variables Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="hidden h-8 gap-1.5 px-2.5 text-xs font-medium text-foreground xl:inline-flex"
            >
              <Braces className="size-3.5 text-neutral-content" />
              <span>Variables</span>
              <span className="tabular-nums text-neutral-content">{variables.length}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[300px] p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">Sample Variable Values</p>
              <span className="text-[11px] text-neutral-content">{variables.length} detected</span>
            </div>
            <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
              {variables.length === 0 ? (
                <p className="py-4 text-center text-xs text-neutral-content">
                  Use {"{{first_name}}"} or other tokens in any text field.
                </p>
              ) : (
                variables.map((v) => (
                  <div key={v.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <code className="font-mono font-medium text-primary">{v.token}</code>
                      <span className="tabular-nums text-neutral-content">{v.count}×</span>
                    </div>
                    <Input
                      value={sampleVars[v.key] || ""}
                      onChange={(e) => setSampleVar(v.key, e.target.value)}
                      placeholder={`Sample for ${v.key}`}
                      className="h-7 text-xs"
                    />
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* Version History Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Version history"
              title="Version history"
              className="hidden lg:inline-flex"
            >
              <History className="size-4 text-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[280px] p-3">
            <p className="mb-2 text-xs font-semibold text-foreground">Version History</p>
            <div className="max-h-[240px] space-y-1.5 overflow-y-auto">
              {versions.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-neutral-background px-2.5 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">{v.label}</p>
                    <p className="text-[10px] text-neutral-content">
                      {new Date(v.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-6 gap-1 px-2 text-[11px]"
                    onClick={() => {
                      restoreVersion(v.id)
                      toast.success("Version restored")
                    }}
                  >
                    <RotateCcw className="size-3" />
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Pre-send Checks Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Pre-send checks"
              className="h-8 gap-1.5 px-2 text-xs"
            >
              <ListChecks className="size-4 text-foreground" />
              {preSendIssues.length > 0 && (
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-warning-bg text-[11px] font-semibold tabular-nums text-warning-header">
                  {preSendIssues.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[310px] p-3">
            <p className="mb-2 text-xs font-semibold text-foreground">Pre-send Email Checks</p>
            {preSendIssues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg bg-success-bg px-3 py-2.5 text-xs font-medium text-success-content">
                <CheckCircle2 className="size-4 shrink-0" />
                All deliverability &amp; accessibility checks passed.
              </div>
            ) : (
              <div className="space-y-2">
                {preSendIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="flex items-start gap-2 rounded-lg border border-border bg-neutral-background p-2.5"
                  >
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning-header" />
                    <div>
                      <p className="text-xs font-semibold text-foreground">{issue.title}</p>
                      <p className="mt-0.5 text-[11px] leading-4 text-neutral-content">
                        {issue.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* Preview */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 px-2.5 text-xs font-medium text-foreground"
          onClick={onOpenPreview}
        >
          <Play className="size-3.5" />
          Preview
        </Button>

        {/* Export Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1 px-3 text-xs font-medium"
            >
              Export
              <ChevronDown className="size-3.5 text-neutral-content" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[215px]">
            <DropdownMenuItem onSelect={handleCopyJsx} className="gap-2 text-xs">
              <Code2 className="size-3.5 text-primary" />
              Copy React Email JSX
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleDownloadJsx} className="gap-2 text-xs">
              <FileCode2 className="size-3.5 text-primary" />
              Download .jsx Component
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleCopyHtml} className="gap-2 text-xs">
              <Copy className="size-3.5" />
              Copy Compiled HTML
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleDownloadHtml} className="gap-2 text-xs">
              <Download className="size-3.5" />
              Download .html File
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleCopyPlainText} className="gap-2 text-xs">
              <FileText className="size-3.5" />
              Copy Plain Text
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Save */}
        <Button
          type="button"
          size="sm"
          className="h-8 gap-1.5 px-3.5 text-xs font-semibold"
          onClick={handleSave}
        >
          <Save className="size-3.5" />
          Save
        </Button>
      </div>
    </header>
  )
}
