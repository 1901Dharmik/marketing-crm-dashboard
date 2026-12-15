import { useMemo, useRef, useState } from "react"
import { useDraggable } from "@dnd-kit/core"
import {
  Blocks,
  Code2,
  Columns2,
  Copy,
  FileCode,
  Heading as HeadingIcon,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Link2,
  Menu,
  Minus,
  MousePointerClick,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shapes,
  SquareMousePointer,
  Terminal,
  Trash2,
  Type,
  Upload,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ELEMENT_CATALOG, uid } from "../emailModel"
import {
  buildStarterTemplates,
  REACT_EMAIL_ASSETS,
  REACT_EMAIL_BLOCKS,
  REACT_EMAIL_SECTION_PRESETS,
} from "../emailTemplatesData"
import { useEmailBuilderStore } from "../useEmailBuilderStore"

const RAIL_TABS = [
  { id: "elements", label: "Elements", icon: Shapes },
  { id: "blocks", label: "Blocks", icon: Blocks },
  { id: "sections", label: "Sections", icon: Columns2 },
  { id: "assets", label: "Assets", icon: ImageIcon },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "layers", label: "Layers", icon: Layers },
]

const ELEMENT_ICONS = {
  heading: HeadingIcon,
  text: Type,
  img: ImageIcon,
  button: MousePointerClick,
  buttonRow: SquareMousePointer,
  link: Link2,
  hr: Minus,
  navLinks: Menu,
  markdown: FileCode,
  codeBlock: Code2,
  codeInline: Terminal,
  footerLinks: LayoutGrid,
}

function DraggableElementTile({ item, onInsert }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-el-${item.type}`,
    data: { source: "palette-element", elementType: item.type, label: item.label },
  })
  const Icon = ELEMENT_ICONS[item.type] || Type

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => onInsert(item.type)}
      {...listeners}
      {...attributes}
      className={`flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-left text-xs font-medium text-foreground transition-all hover:border-primary/60 hover:bg-primary-light/40 cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50 ring-2 ring-primary" : ""
      }`}
      title={`Click or drag ${item.component}`}
    >
      <Icon className="size-3.5 shrink-0 text-neutral-content" />
      <span className="truncate">{item.label}</span>
    </button>
  )
}

function DraggableBlockCard({ block, onAdd }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-blk-${block.id}`,
    data: { source: "palette-block", blockId: block.id, label: block.name },
  })

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onAdd}
      {...listeners}
      {...attributes}
      className={`w-full rounded-lg border border-border bg-card p-2.5 text-left transition-all hover:border-primary/60 hover:bg-primary-light/30 cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50 ring-2 ring-primary" : ""
      }`}
    >
      <p className="text-xs font-semibold text-foreground">{block.name}</p>
      <p className="mt-0.5 text-[11px] leading-4 text-neutral-content">{block.desc}</p>
    </button>
  )
}

function DraggableSectionCard({ preset, onAdd }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-sec-${preset.id}`,
    data: { source: "palette-section", presetId: preset.id, label: preset.name },
  })

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onAdd}
      {...listeners}
      {...attributes}
      className={`w-full rounded-lg border border-border bg-card p-2.5 text-left transition-all hover:border-primary/60 hover:bg-primary-light/30 cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50 ring-2 ring-primary" : ""
      }`}
    >
      <div className="mb-2 flex gap-1">
        {preset.ratios.map((r, i) => (
          <div
            key={i}
            style={{ width: `${r}%` }}
            className="h-5 rounded border border-primary/30 bg-primary-light/70"
          />
        ))}
      </div>
      <p className="text-xs font-semibold text-foreground">{preset.name}</p>
      <p className="text-[11px] text-neutral-content">{preset.desc}</p>
    </button>
  )
}

export default function BuilderLeftSidebar() {
  const [activeTab, setActiveTab] = useState("elements")
  const [collapsed, setCollapsed] = useState(false)
  const [query, setQuery] = useState("")
  const fileRef = useRef(null)

  const doc = useEmailBuilderStore((s) => s.doc)
  const selectedSectionId = useEmailBuilderStore((s) => s.selectedSectionId)
  const selectedElementId = useEmailBuilderStore((s) => s.selectedElementId)
  const customAssets = useEmailBuilderStore((s) => s.customAssets)
  const insertElement = useEmailBuilderStore((s) => s.insertElement)
  const addSection = useEmailBuilderStore((s) => s.addSection)
  const selectSection = useEmailBuilderStore((s) => s.selectSection)
  const selectElement = useEmailBuilderStore((s) => s.selectElement)
  const duplicateSection = useEmailBuilderStore((s) => s.duplicateSection)
  const deleteSection = useEmailBuilderStore((s) => s.deleteSection)
  const deleteElement = useEmailBuilderStore((s) => s.deleteElement)
  const updateElement = useEmailBuilderStore((s) => s.updateElement)
  const applyStarterTemplate = useEmailBuilderStore((s) => s.applyStarterTemplate)
  const addCustomAsset = useEmailBuilderStore((s) => s.addCustomAsset)

  const starterTemplates = useMemo(() => buildStarterTemplates(), [])

  const filteredElements = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ELEMENT_CATALOG
    return ELEMENT_CATALOG.filter(
      (e) => e.label.toLowerCase().includes(q) || e.component.toLowerCase().includes(q)
    )
  }, [query])

  const allAssets = useMemo(
    () => [...customAssets, ...REACT_EMAIL_ASSETS],
    [customAssets]
  )

  const handleTabClick = (id) => {
    if (activeTab === id && !collapsed) return
    setActiveTab(id)
    setCollapsed(false)
  }

  const handleUseAsset = (asset) => {
    if (selectedElementId) {
      const activeSec = doc.sections.find((s) => s.id === selectedSectionId)
      const activeEl = activeSec?.columns
        .flatMap((c) => c.elements)
        .find((e) => e.id === selectedElementId)
      if (activeEl?.type === "img") {
        updateElement(activeEl.id, { src: asset.url, alt: asset.name })
        toast.success("Updated selected <Img> source")
        return
      }
    }
    insertElement("img", null, null, null, { src: asset.url, alt: asset.name })
    toast.success("Inserted <Img> onto canvas")
  }

  const handleUploadAsset = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const asset = {
        id: uid("ast"),
        name: file.name.replace(/\.[^.]+$/, ""),
        url: String(reader.result),
      }
      addCustomAsset(asset)
      handleUseAsset(asset)
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  return (
    <aside className="flex h-full shrink-0 border-r border-border bg-card">
      {/* Left Vertical Icon Rail */}
      <nav
        aria-label="Builder panels"
        className="flex w-[60px] shrink-0 flex-col items-center gap-1 border-r border-border bg-card py-2.5"
      >
        {RAIL_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id && !collapsed
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleTabClick(id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-[50px] flex-col items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary-light text-primary font-semibold"
                  : "text-neutral-content hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              <span className="leading-none">{label}</span>
            </button>
          )
        })}

        {collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Expand left panel"
            className="mt-auto"
            onClick={() => setCollapsed(false)}
          >
            <PanelLeftOpen className="size-4" />
          </Button>
        )}
      </nav>

      {/* Expandable Tool Drawer */}
      {!collapsed && (
        <div className="flex w-[248px] flex-col overflow-hidden bg-card">
          <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-border px-3.5">
            <span className="text-xs font-semibold capitalize text-foreground">
              {RAIL_TABS.find((t) => t.id === activeTab)?.label}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Collapse panel"
              onClick={() => setCollapsed(true)}
              className="size-7 text-neutral-content"
            >
              <PanelLeftClose className="size-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {/* ELEMENTS TAB */}
            {activeTab === "elements" && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search elements..."
                    aria-label="Search elements"
                    className="h-8 w-full rounded-lg border border-border bg-neutral-background pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:bg-card"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {filteredElements.map((item) => (
                    <DraggableElementTile
                      key={item.type}
                      item={item}
                      onInsert={(type) => {
                        insertElement(type)
                        toast.success(`Added ${item.component}`)
                      }}
                    />
                  ))}
                </div>

                <p className="pt-2 text-[11px] leading-4 text-neutral-content">
                  Click or drag any React Email element onto the canvas.
                </p>
              </div>
            )}

            {/* BLOCKS TAB */}
            {activeTab === "blocks" && (
              <div className="space-y-2.5">
                {REACT_EMAIL_BLOCKS.map((blk) => (
                  <DraggableBlockCard
                    key={blk.id}
                    block={blk}
                    onAdd={() => {
                      addSection("one-col", null, blk.create())
                      toast.success(`Added "${blk.name}" block`)
                    }}
                  />
                ))}
              </div>
            )}

            {/* SECTIONS TAB */}
            {activeTab === "sections" && (
              <div className="space-y-2.5">
                {REACT_EMAIL_SECTION_PRESETS.map((preset) => (
                  <DraggableSectionCard
                    key={preset.id}
                    preset={preset}
                    onAdd={() => {
                      addSection(preset.id)
                      toast.success(`Added ${preset.name} section`)
                    }}
                  />
                ))}
              </div>
            )}

            {/* ASSETS TAB */}
            {activeTab === "assets" && (
              <div className="space-y-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadAsset}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full gap-1.5 text-xs"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="size-3.5" />
                  Upload Image Asset
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  {allAssets.map((ast) => (
                    <button
                      key={ast.id}
                      type="button"
                      onClick={() => handleUseAsset(ast)}
                      className="group overflow-hidden rounded-lg border border-border bg-neutral-background text-left transition-all hover:border-primary cursor-pointer"
                    >
                      <div className="h-[72px] w-full overflow-hidden bg-muted">
                        <img
                          src={ast.url}
                          alt={ast.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <p className="truncate px-2 py-1.5 text-[10px] font-medium text-foreground">
                        {ast.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TEMPLATES TAB */}
            {activeTab === "templates" && (
              <div className="space-y-2.5">
                <p className="text-[11px] text-neutral-content">
                  Official React Email layouts — click to load &amp; edit every block.
                </p>
                {starterTemplates.map((tpl) => {
                  const isCurrent = doc?.name === tpl.name
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        applyStarterTemplate(tpl)
                        toast.success(`Loaded "${tpl.name}" template`)
                      }}
                      className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        isCurrent
                          ? "border-primary bg-primary-light/40"
                          : "border-border bg-card hover:border-primary/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {tpl.name}
                        </p>
                        <span className="shrink-0 rounded-full bg-neutral-background px-2 py-0.5 text-[10px] font-medium text-neutral-content">
                          {tpl.type}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-neutral-content">
                        {tpl.previewText}
                      </p>
                      <p className="mt-1.5 text-[10px] font-medium text-primary">
                        {tpl.sections.length} React Email sections
                      </p>
                    </button>
                  )
                })}
              </div>
            )}

            {/* LAYERS TAB (Figma-style outline tree) */}
            {activeTab === "layers" && (
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-content">
                  &lt;Container&gt; ({doc?.sections?.length || 0} sections)
                </p>

                {(doc?.sections || []).map((sec, sIdx) => {
                  const secSelected = selectedSectionId === sec.id && !selectedElementId
                  return (
                    <div
                      key={sec.id}
                      className="rounded-lg border border-border bg-neutral-background/60 p-1.5"
                    >
                      <div
                        className={`flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs ${
                          secSelected
                            ? "bg-primary-light font-semibold text-primary"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectSection(sec.id)}
                          className="min-w-0 flex-1 truncate text-left cursor-pointer"
                        >
                          {sIdx + 1}. {sec.name || "Section"}
                        </button>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            aria-label={`Duplicate ${sec.name}`}
                            onClick={() => duplicateSection(sec.id)}
                            className="rounded p-1 text-neutral-content hover:bg-card hover:text-foreground cursor-pointer"
                          >
                            <Copy className="size-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${sec.name}`}
                            onClick={() => deleteSection(sec.id)}
                            className="rounded p-1 text-neutral-content hover:bg-card hover:text-error-content cursor-pointer"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-1 space-y-0.5 pl-3">
                        {sec.columns.map((col, cIdx) => (
                          <div key={col.id} className="space-y-0.5">
                            {sec.columns.length > 1 && (
                              <p className="px-1.5 pt-1 text-[10px] font-medium text-neutral-sub-content">
                                Column {cIdx + 1} ({Math.round(col.widthPct)}%)
                              </p>
                            )}
                            {col.elements.map((el) => {
                              const elSelected = selectedElementId === el.id
                              const meta = ELEMENT_CATALOG.find((m) => m.type === el.type)
                              return (
                                <div
                                  key={el.id}
                                  className={`flex items-center justify-between gap-1 rounded px-2 py-1 text-[11px] ${
                                    elSelected
                                      ? "bg-primary text-primary-foreground font-medium"
                                      : "text-neutral-content hover:bg-card hover:text-foreground"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => selectElement(sec.id, col.id, el.id)}
                                    className="min-w-0 flex-1 truncate text-left cursor-pointer"
                                  >
                                    {meta?.component || `<${el.type}>`}
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${meta?.label || el.type}`}
                                    onClick={() => deleteElement(el.id)}
                                    className={`rounded p-0.5 cursor-pointer ${
                                      elSelected
                                        ? "hover:bg-white/20"
                                        : "hover:text-error-content"
                                    }`}
                                  >
                                    <Trash2 className="size-3" />
                                  </button>
                                </div>
                              )
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
