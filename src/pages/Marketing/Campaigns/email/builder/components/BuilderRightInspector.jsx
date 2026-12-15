import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Braces,
  Copy,
  Plus,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  ELEMENT_CATALOG,
  findElementLocation,
  KNOWN_VARIABLES,
  uid,
} from "../emailModel"
import { REACT_EMAIL_THEME_PRESETS } from "../emailTemplatesData"
import { useEmailBuilderStore } from "../useEmailBuilderStore"

const COLUMN_SPLITS = [
  { label: "1 Col", ratios: [100] },
  { label: "50 / 50", ratios: [50, 50] },
  { label: "35 / 65", ratios: [35, 65] },
  { label: "3 Cols", ratios: [33.33, 33.33, 33.33] },
]

function VarPicker({ onInsert }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-neutral-content hover:bg-muted hover:text-primary cursor-pointer"
        >
          <Braces className="size-3" />
          Var
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[190px]">
        {KNOWN_VARIABLES.map((v) => (
          <DropdownMenuItem
            key={v.key}
            onSelect={() => onInsert(`{{${v.key}}}`)}
            className="flex items-center justify-between text-xs"
          >
            <span>{v.label}</span>
            <code className="font-mono text-[10px] text-primary">{`{{${v.key}}}`}</code>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ColorInput({ label, value, onChange }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px] font-medium text-neutral-content">{label}</Label>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          aria-label={label}
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-8 shrink-0 cursor-pointer rounded border border-border bg-card p-0.5"
        />
        <Input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 font-mono text-xs"
        />
      </div>
    </div>
  )
}

function AlignToggle({ value, onChange }) {
  return (
    <div className="flex items-center rounded-lg border border-border bg-neutral-background p-0.5">
      {[
        { id: "left", icon: AlignLeft, label: "Align left" },
        { id: "center", icon: AlignCenter, label: "Align center" },
        { id: "right", icon: AlignRight, label: "Align right" },
      ].map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          onClick={() => onChange(id)}
          className={`flex flex-1 items-center justify-center rounded-md py-1.5 transition-colors cursor-pointer ${
            value === id
              ? "bg-card text-primary shadow-2xs"
              : "text-neutral-content hover:text-foreground"
          }`}
        >
          <Icon className="size-3.5" />
        </button>
      ))}
    </div>
  )
}

export default function BuilderRightInspector({ variables }) {
  const doc = useEmailBuilderStore((s) => s.doc)
  const inspectorTab = useEmailBuilderStore((s) => s.inspectorTab)
  const selectedSectionId = useEmailBuilderStore((s) => s.selectedSectionId)
  const selectedElementId = useEmailBuilderStore((s) => s.selectedElementId)

  const setInspectorTab = useEmailBuilderStore((s) => s.setInspectorTab)
  const updateDocMeta = useEmailBuilderStore((s) => s.updateDocMeta)
  const updateTheme = useEmailBuilderStore((s) => s.updateTheme)
  const updateLayout = useEmailBuilderStore((s) => s.updateLayout)
  const updateSection = useEmailBuilderStore((s) => s.updateSection)
  const setSectionColumns = useEmailBuilderStore((s) => s.setSectionColumns)
  const duplicateSection = useEmailBuilderStore((s) => s.duplicateSection)
  const deleteSection = useEmailBuilderStore((s) => s.deleteSection)
  const updateElement = useEmailBuilderStore((s) => s.updateElement)
  const duplicateElement = useEmailBuilderStore((s) => s.duplicateElement)
  const deleteElement = useEmailBuilderStore((s) => s.deleteElement)
  const moveElementByOffset = useEmailBuilderStore((s) => s.moveElementByOffset)

  const elementLoc = selectedElementId
    ? findElementLocation(doc?.sections || [], selectedElementId)
    : null
  const activeElement = elementLoc?.element || null
  const activeSection = (doc?.sections || []).find((s) => s.id === selectedSectionId) || null
  const elementMeta = activeElement
    ? ELEMENT_CATALOG.find((c) => c.type === activeElement.type)
    : null

  const subjectLen = String(doc?.subject || "").length

  return (
    <aside className="flex h-full w-[304px] shrink-0 flex-col border-l border-border bg-card">
      {/* 3-Tab Header matching screenshot */}
      <div className="grid h-[44px] shrink-0 grid-cols-3 border-b border-border px-2">
        {[
          { id: "design", label: "Design" },
          { id: "email", label: "Email" },
          { id: "theme", label: "Theme" },
        ].map((tab) => {
          const isActive = inspectorTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInspectorTab(tab.id)}
              className={`my-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-neutral-background text-foreground shadow-2xs"
                  : "text-neutral-content hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Scrollable Inspector Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* ──────── EMAIL TAB (Exact screenshot structure) ──────── */}
        {inspectorTab === "email" && (
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-foreground">Template details</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-[11px] font-medium text-neutral-content">Type</Label>
                  <Select
                    value={doc?.type || "Marketing"}
                    onValueChange={(val) => updateDocMeta({ type: val })}
                  >
                    <SelectTrigger className="h-8 bg-neutral-background text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Transactional">Transactional</SelectItem>
                      <SelectItem value="Newsletter">Newsletter</SelectItem>
                      <SelectItem value="Lifecycle">Lifecycle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-medium text-neutral-content">
                    Template type
                  </Label>
                  <Select
                    value={doc?.templateType || "Predefined"}
                    onValueChange={(val) => updateDocMeta({ templateType: val })}
                  >
                    <SelectTrigger className="h-8 bg-neutral-background text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Predefined">Predefined</SelectItem>
                      <SelectItem value="Custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Subject Line */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-subject" className="text-[11px] font-medium text-neutral-content">
                    Subject line
                  </Label>
                  <VarPicker
                    onInsert={(token) =>
                      updateDocMeta({ subject: `${doc?.subject || ""} ${token}`.trim() })
                    }
                  />
                </div>
                <Input
                  id="email-subject"
                  value={doc?.subject || ""}
                  onChange={(e) => updateDocMeta({ subject: e.target.value })}
                  placeholder="Enter subject line..."
                  className="h-9 bg-neutral-background text-xs"
                />
                <p
                  className={`text-[11px] tabular-nums ${
                    subjectLen > 60 ? "text-warning-header font-medium" : "text-neutral-sub-content"
                  }`}
                >
                  {subjectLen} / 60 characters
                </p>
              </div>

              {/* Preview Text */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-preview" className="text-[11px] font-medium text-neutral-content">
                    Preview text
                  </Label>
                  <VarPicker
                    onInsert={(token) =>
                      updateDocMeta({ previewText: `${doc?.previewText || ""} ${token}`.trim() })
                    }
                  />
                </div>
                <Input
                  id="email-preview"
                  value={doc?.previewText || ""}
                  onChange={(e) => updateDocMeta({ previewText: e.target.value })}
                  placeholder="Inbox preview snippet..."
                  className="h-9 bg-neutral-background text-xs"
                />
              </div>
            </div>

            <div className="h-px bg-border" />

            {/* Detected Variables */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-foreground">Detected variables</p>
                <span className="text-[11px] tabular-nums text-neutral-content">
                  {variables.length} used
                </span>
              </div>
              {variables.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-3 text-center text-[11px] text-neutral-content">
                  No merge variables detected yet.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {variables.map((v) => (
                    <div
                      key={v.key}
                      className="flex items-center justify-between rounded-lg bg-neutral-background px-2.5 py-1.5"
                    >
                      <code className="font-mono text-[11px] font-medium text-foreground">
                        {v.token}
                      </code>
                      <span className="text-[11px] tabular-nums text-neutral-sub-content">
                        {v.count}×
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="h-px bg-border" />

            {/* Layout */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-foreground">Layout</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-content">Container width (px)</Label>
                  <Input
                    type="number"
                    min={320}
                    max={800}
                    value={doc?.layout?.containerWidth ?? 600}
                    onChange={(e) =>
                      updateLayout({ containerWidth: Number(e.target.value) || 600 })
                    }
                    className="h-8 text-xs tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-content">Outer Y padding</Label>
                  <Input
                    type="number"
                    min={0}
                    max={80}
                    value={doc?.layout?.bodyPaddingY ?? 24}
                    onChange={(e) =>
                      updateLayout({ bodyPaddingY: Number(e.target.value) || 0 })
                    }
                    className="h-8 text-xs tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <ColorInput
                  label="Canvas BG"
                  value={doc?.theme?.bodyBg}
                  onChange={(val) => updateTheme({ bodyBg: val })}
                />
                <ColorInput
                  label="Email BG"
                  value={doc?.theme?.contentBg}
                  onChange={(val) => updateTheme({ contentBg: val })}
                />
              </div>
            </div>
          </div>
        )}

        {/* ──────── DESIGN TAB (Figma + Elementor Node Properties) ──────── */}
        {inspectorTab === "design" && (
          <div className="space-y-4">
            {activeElement ? (
              <>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-neutral-background px-2.5 py-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      {elementMeta?.label || activeElement.type}
                    </p>
                    <code className="text-[10px] font-mono text-primary">
                      {elementMeta?.component || `<${activeElement.type}>`}
                    </code>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Move element up"
                      className="size-7"
                      onClick={() => moveElementByOffset(activeElement.id, -1)}
                    >
                      <ArrowUp className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Move element down"
                      className="size-7"
                      onClick={() => moveElementByOffset(activeElement.id, 1)}
                    >
                      <ArrowDown className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Duplicate element"
                      className="size-7"
                      onClick={() => duplicateElement(activeElement.id)}
                    >
                      <Copy className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Delete element"
                      className="size-7 text-error-content hover:text-error-content"
                      onClick={() => deleteElement(activeElement.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Heading / Text / Markdown Content */}
                {(activeElement.type === "heading" ||
                  activeElement.type === "text" ||
                  activeElement.type === "markdown") && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-[11px] font-medium text-neutral-content">
                          {activeElement.type === "markdown" ? "Markdown source" : "Content"}
                        </Label>
                        <VarPicker
                          onInsert={(token) =>
                            updateElement(activeElement.id, {
                              content: `${activeElement.content || ""}${token}`,
                            })
                          }
                        />
                      </div>
                      <Textarea
                        rows={activeElement.type === "markdown" ? 6 : 4}
                        value={activeElement.content || ""}
                        onChange={(e) =>
                          updateElement(activeElement.id, { content: e.target.value })
                        }
                        className="text-xs"
                      />
                    </div>

                    {activeElement.type === "heading" && (
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Heading level</Label>
                        <Select
                          value={activeElement.as || "h2"}
                          onValueChange={(val) => updateElement(activeElement.id, { as: val })}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["h1", "h2", "h3", "h4", "h5", "h6"].map((h) => (
                              <SelectItem key={h} value={h}>
                                {h.toUpperCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Font size (px)</Label>
                        <Input
                          type="number"
                          min={10}
                          max={64}
                          value={activeElement.fontSize ?? 16}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              fontSize: Number(e.target.value) || 14,
                            })
                          }
                          className="h-8 text-xs tabular-nums"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Weight</Label>
                        <Select
                          value={String(activeElement.fontWeight || "400")}
                          onValueChange={(val) =>
                            updateElement(activeElement.id, { fontWeight: val })
                          }
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="400">Regular</SelectItem>
                            <SelectItem value="500">Medium</SelectItem>
                            <SelectItem value="600">Semibold</SelectItem>
                            <SelectItem value="700">Bold</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {activeElement.type !== "markdown" && (
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Alignment</Label>
                        <AlignToggle
                          value={activeElement.align || "left"}
                          onChange={(val) => updateElement(activeElement.id, { align: val })}
                        />
                      </div>
                    )}

                    <ColorInput
                      label="Text color"
                      value={activeElement.color}
                      onChange={(val) => updateElement(activeElement.id, { color: val })}
                    />
                  </div>
                )}

                {/* Button */}
                {activeElement.type === "button" && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Button label</Label>
                      <Input
                        value={activeElement.label || ""}
                        onChange={(e) =>
                          updateElement(activeElement.id, { label: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Destination URL</Label>
                      <Input
                        value={activeElement.href || ""}
                        onChange={(e) =>
                          updateElement(activeElement.id, { href: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Alignment</Label>
                      <AlignToggle
                        value={activeElement.align || "center"}
                        onChange={(val) => updateElement(activeElement.id, { align: val })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <ColorInput
                        label="Fill color"
                        value={activeElement.backgroundColor}
                        onChange={(val) =>
                          updateElement(activeElement.id, { backgroundColor: val })
                        }
                      />
                      <ColorInput
                        label="Text color"
                        value={activeElement.color}
                        onChange={(val) => updateElement(activeElement.id, { color: val })}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] text-neutral-content">Radius</Label>
                        <Input
                          type="number"
                          min={0}
                          max={40}
                          value={activeElement.borderRadius ?? 8}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              borderRadius: Number(e.target.value) || 0,
                            })
                          }
                          className="h-8 text-xs tabular-nums"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] text-neutral-content">Pad Y</Label>
                        <Input
                          type="number"
                          min={4}
                          max={32}
                          value={activeElement.paddingY ?? 13}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              paddingY: Number(e.target.value) || 10,
                            })
                          }
                          className="h-8 text-xs tabular-nums"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] text-neutral-content">Pad X</Label>
                        <Input
                          type="number"
                          min={8}
                          max={64}
                          value={activeElement.paddingXBtn ?? 28}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              paddingXBtn: Number(e.target.value) || 20,
                            })
                          }
                          className="h-8 text-xs tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Button Row */}
                {activeElement.type === "buttonRow" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-[11px] font-semibold">Buttons</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-6 gap-1 px-2 text-[11px]"
                        onClick={() =>
                          updateElement(activeElement.id, {
                            buttons: [
                              ...(activeElement.buttons || []),
                              {
                                id: uid("btn"),
                                label: "Action",
                                href: "https://sajivan.in",
                                backgroundColor: "#0563E6",
                                color: "#FFFFFF",
                                borderRadius: 8,
                              },
                            ],
                          })
                        }
                      >
                        <Plus className="size-3" /> Add
                      </Button>
                    </div>
                    {(activeElement.buttons || []).map((btn, idx) => (
                      <div
                        key={btn.id}
                        className="space-y-2 rounded-lg border border-border bg-neutral-background p-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-medium">Button {idx + 1}</span>
                          {(activeElement.buttons || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateElement(activeElement.id, {
                                  buttons: activeElement.buttons.filter((b) => b.id !== btn.id),
                                })
                              }
                              className="text-error-content cursor-pointer"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          )}
                        </div>
                        <Input
                          value={btn.label}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              buttons: activeElement.buttons.map((b) =>
                                b.id === btn.id ? { ...b, label: e.target.value } : b
                              ),
                            })
                          }
                          placeholder="Label"
                          className="h-7 bg-card text-xs"
                        />
                        <Input
                          value={btn.href}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              buttons: activeElement.buttons.map((b) =>
                                b.id === btn.id ? { ...b, href: e.target.value } : b
                              ),
                            })
                          }
                          placeholder="https://..."
                          className="h-7 bg-card text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Image */}
                {activeElement.type === "img" && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Image URL</Label>
                      <Input
                        value={activeElement.src || ""}
                        onChange={(e) => updateElement(activeElement.id, { src: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Alt text</Label>
                      <Input
                        value={activeElement.alt || ""}
                        onChange={(e) => updateElement(activeElement.id, { alt: e.target.value })}
                        placeholder="Describe image for screen readers"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Width (px)</Label>
                        <Input
                          type="number"
                          min={40}
                          max={640}
                          value={activeElement.width ?? 520}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              width: Number(e.target.value) || 200,
                            })
                          }
                          className="h-8 text-xs tabular-nums"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Radius (px)</Label>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={activeElement.borderRadius ?? 8}
                          onChange={(e) =>
                            updateElement(activeElement.id, {
                              borderRadius: Number(e.target.value) || 0,
                            })
                          }
                          className="h-8 text-xs tabular-nums"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Alignment</Label>
                      <AlignToggle
                        value={activeElement.align || "center"}
                        onChange={(val) => updateElement(activeElement.id, { align: val })}
                      />
                    </div>
                  </div>
                )}

                {/* Link */}
                {activeElement.type === "link" && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Link label</Label>
                      <Input
                        value={activeElement.label || ""}
                        onChange={(e) => updateElement(activeElement.id, { label: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Href</Label>
                      <Input
                        value={activeElement.href || ""}
                        onChange={(e) => updateElement(activeElement.id, { href: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                    <AlignToggle
                      value={activeElement.align || "center"}
                      onChange={(val) => updateElement(activeElement.id, { align: val })}
                    />
                    <ColorInput
                      label="Link color"
                      value={activeElement.color}
                      onChange={(val) => updateElement(activeElement.id, { color: val })}
                    />
                  </div>
                )}

                {/* Nav Links / Footer Links */}
                {(activeElement.type === "navLinks" || activeElement.type === "footerLinks") && (
                  <div className="space-y-3">
                    <ColorInput
                      label="Link text color"
                      value={activeElement.color}
                      onChange={(val) => updateElement(activeElement.id, { color: val })}
                    />
                    <div className="flex items-center justify-between">
                      <Label className="text-[11px] font-semibold">Links</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-6 gap-1 px-2 text-[11px]"
                        onClick={() =>
                          updateElement(activeElement.id, {
                            links: [
                              ...(activeElement.links || []),
                              { id: uid("lnk"), label: "New link", href: "https://sajivan.in" },
                            ],
                          })
                        }
                      >
                        <Plus className="size-3" /> Add
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {(activeElement.links || []).map((lnk) => (
                        <div
                          key={lnk.id}
                          className="grid grid-cols-[1fr_1fr_auto] gap-1.5 rounded-lg border border-border bg-neutral-background p-2"
                        >
                          <Input
                            value={lnk.label}
                            onChange={(e) =>
                              updateElement(activeElement.id, {
                                links: activeElement.links.map((l) =>
                                  l.id === lnk.id ? { ...l, label: e.target.value } : l
                                ),
                              })
                            }
                            className="h-7 bg-card text-xs"
                          />
                          <Input
                            value={lnk.href}
                            onChange={(e) =>
                              updateElement(activeElement.id, {
                                links: activeElement.links.map((l) =>
                                  l.id === lnk.id ? { ...l, href: e.target.value } : l
                                ),
                              })
                            }
                            className="h-7 bg-card text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateElement(activeElement.id, {
                                links: activeElement.links.filter((l) => l.id !== lnk.id),
                              })
                            }
                            className="px-1 text-error-content cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hr Divider */}
                {activeElement.type === "hr" && (
                  <div className="space-y-3">
                    <ColorInput
                      label="Line color"
                      value={activeElement.borderColor}
                      onChange={(val) => updateElement(activeElement.id, { borderColor: val })}
                    />
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Thickness (px)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={8}
                        value={activeElement.borderWidth ?? 1}
                        onChange={(e) =>
                          updateElement(activeElement.id, {
                            borderWidth: Number(e.target.value) || 1,
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {/* CodeBlock */}
                {activeElement.type === "codeBlock" && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Code</Label>
                      <Textarea
                        rows={5}
                        value={activeElement.code || ""}
                        onChange={(e) => updateElement(activeElement.id, { code: e.target.value })}
                        className="font-mono text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Language</Label>
                        <Select
                          value={activeElement.language || "javascript"}
                          onValueChange={(val) =>
                            updateElement(activeElement.id, { language: val })
                          }
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="javascript">JavaScript</SelectItem>
                            <SelectItem value="typescript">TypeScript</SelectItem>
                            <SelectItem value="jsx">JSX</SelectItem>
                            <SelectItem value="html">HTML</SelectItem>
                            <SelectItem value="bash">Bash</SelectItem>
                            <SelectItem value="json">JSON</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-neutral-content">Prism Theme</Label>
                        <Select
                          value={activeElement.codeTheme || "dracula"}
                          onValueChange={(val) =>
                            updateElement(activeElement.id, { codeTheme: val })
                          }
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="dracula">Dracula</SelectItem>
                            <SelectItem value="vscDarkPlus">VS Code Dark</SelectItem>
                            <SelectItem value="oneLight">One Light</SelectItem>
                            <SelectItem value="ghcolors">GitHub Light</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Show line numbers</Label>
                      <Switch
                        checked={Boolean(activeElement.lineNumbers)}
                        onCheckedChange={(checked) =>
                          updateElement(activeElement.id, { lineNumbers: checked })
                        }
                      />
                    </div>
                  </div>
                )}

                {/* CodeInline */}
                {activeElement.type === "codeInline" && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Prefix text</Label>
                      <Input
                        value={activeElement.prefixText || ""}
                        onChange={(e) =>
                          updateElement(activeElement.id, { prefixText: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-neutral-content">Inline code token</Label>
                      <Input
                        value={activeElement.code || ""}
                        onChange={(e) => updateElement(activeElement.id, { code: e.target.value })}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <ColorInput
                        label="Pill BG"
                        value={activeElement.backgroundColor}
                        onChange={(val) =>
                          updateElement(activeElement.id, { backgroundColor: val })
                        }
                      />
                      <ColorInput
                        label="Code color"
                        value={activeElement.color}
                        onChange={(val) => updateElement(activeElement.id, { color: val })}
                      />
                    </div>
                  </div>
                )}

                {/* Shared Element Spacing */}
                <div className="space-y-2 border-t border-border pt-3">
                  <p className="text-[11px] font-semibold text-foreground">Spacing (px)</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] text-neutral-content">Top</Label>
                      <Input
                        type="number"
                        min={0}
                        max={80}
                        value={activeElement.paddingTop ?? 0}
                        onChange={(e) =>
                          updateElement(activeElement.id, {
                            paddingTop: Number(e.target.value) || 0,
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] text-neutral-content">Bottom</Label>
                      <Input
                        type="number"
                        min={0}
                        max={80}
                        value={activeElement.paddingBottom ?? 0}
                        onChange={(e) =>
                          updateElement(activeElement.id, {
                            paddingBottom: Number(e.target.value) || 0,
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] text-neutral-content">Sides</Label>
                      <Input
                        type="number"
                        min={0}
                        max={80}
                        value={activeElement.paddingX ?? 0}
                        onChange={(e) =>
                          updateElement(activeElement.id, {
                            paddingX: Number(e.target.value) || 0,
                          })
                        }
                        className="h-8 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : activeSection ? (
              /* SECTION PROPERTIES */
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-neutral-background px-2.5 py-2">
                  <div>
                    <p className="text-xs font-semibold text-foreground">{activeSection.name}</p>
                    <code className="text-[10px] font-mono text-primary">&lt;Section&gt;</code>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Duplicate section"
                      className="size-7"
                      onClick={() => duplicateSection(activeSection.id)}
                    >
                      <Copy className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Delete section"
                      className="size-7 text-error-content hover:text-error-content"
                      onClick={() => deleteSection(activeSection.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] text-neutral-content">Section label</Label>
                  <Input
                    value={activeSection.name || ""}
                    onChange={(e) =>
                      updateSection(activeSection.id, { name: e.target.value })
                    }
                    className="h-8 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[11px] text-neutral-content">Column layout</Label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {COLUMN_SPLITS.map((split) => (
                      <Button
                        key={split.label}
                        type="button"
                        variant={
                          activeSection.columns.length === split.ratios.length &&
                          Math.round(activeSection.columns[0].widthPct) ===
                            Math.round(split.ratios[0])
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="h-7 text-[11px]"
                        onClick={() => setSectionColumns(activeSection.id, split.ratios)}
                      >
                        {split.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <ColorInput
                  label="Section background"
                  value={activeSection.backgroundColor}
                  onChange={(val) =>
                    updateSection(activeSection.id, { backgroundColor: val })
                  }
                />

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px] text-neutral-content">Pad Top</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={activeSection.paddingTop ?? 24}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          paddingTop: Number(e.target.value) || 0,
                        })
                      }
                      className="h-8 text-xs tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-neutral-content">Pad Bot</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={activeSection.paddingBottom ?? 24}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          paddingBottom: Number(e.target.value) || 0,
                        })
                      }
                      className="h-8 text-xs tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] text-neutral-content">Pad X</Label>
                    <Input
                      type="number"
                      min={0}
                      max={80}
                      value={activeSection.paddingX ?? 32}
                      onChange={(e) =>
                        updateSection(activeSection.id, {
                          paddingX: Number(e.target.value) || 0,
                        })
                      }
                      className="h-8 text-xs tabular-nums"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-neutral-background p-5 text-center">
                <p className="text-xs font-semibold text-foreground">No element selected</p>
                <p className="mt-1 text-[11px] leading-4 text-neutral-content">
                  Click any React Email section or element on the canvas to edit its content,
                  colors, typography, and spacing.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 h-7 text-xs"
                  onClick={() => setInspectorTab("email")}
                >
                  Edit Email Settings
                </Button>
              </div>
            )}
          </div>
        )}

        {/* ──────── THEME TAB ──────── */}
        {inspectorTab === "theme" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">Theme presets</p>
              <div className="grid grid-cols-2 gap-2">
                {REACT_EMAIL_THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updateTheme(preset.theme)}
                    className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary cursor-pointer"
                  >
                    <span
                      className="size-4 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.theme.primaryColor }}
                    />
                    <span className="truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-neutral-content">Font family</Label>
                <Select
                  value={doc?.theme?.fontFamily || ""}
                  onValueChange={(val) => updateTheme({ fontFamily: val })}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Choose font" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">
                      Inter (Sans-serif)
                    </SelectItem>
                    <SelectItem value="Georgia, 'Times New Roman', serif">
                      Georgia (Editorial Serif)
                    </SelectItem>
                    <SelectItem value="'Helvetica Neue', Helvetica, Arial, sans-serif">
                      Helvetica / Arial
                    </SelectItem>
                    <SelectItem value="'Courier New', Courier, monospace">
                      Monospace
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <ColorInput
                  label="Primary color"
                  value={doc?.theme?.primaryColor}
                  onChange={(val) => updateTheme({ primaryColor: val })}
                />
                <ColorInput
                  label="Link color"
                  value={doc?.theme?.linkColor}
                  onChange={(val) => updateTheme({ linkColor: val })}
                />
                <ColorInput
                  label="Heading text"
                  value={doc?.theme?.textColor}
                  onChange={(val) => updateTheme({ textColor: val })}
                />
                <ColorInput
                  label="Body text"
                  value={doc?.theme?.mutedColor}
                  onChange={(val) => updateTheme({ mutedColor: val })}
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-neutral-content">
                  Default button radius (px)
                </Label>
                <Input
                  type="number"
                  min={0}
                  max={32}
                  value={doc?.theme?.buttonRadius ?? 8}
                  onChange={(e) =>
                    updateTheme({ buttonRadius: Number(e.target.value) || 0 })
                  }
                  className="h-8 text-xs tabular-nums"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
