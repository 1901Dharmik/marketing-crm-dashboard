import { useState } from "react"
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Column, Container, Row, Section } from "@react-email/components"
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Monitor,
  Plus,
  Smartphone,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DEFAULT_LAYOUT, DEFAULT_THEME, ELEMENT_CATALOG } from "../emailModel"
import { ReactEmailElement } from "../ReactEmailRenderer"
import { useEmailBuilderStore } from "../useEmailBuilderStore"

function SortableElementNode({ sectionId, columnId, element, theme }) {
  const selectedElementId = useEmailBuilderStore((s) => s.selectedElementId)
  const selectElement = useEmailBuilderStore((s) => s.selectElement)
  const updateElement = useEmailBuilderStore((s) => s.updateElement)
  const duplicateElement = useEmailBuilderStore((s) => s.duplicateElement)
  const deleteElement = useEmailBuilderStore((s) => s.deleteElement)

  const [editingInline, setEditingInline] = useState(false)

  const isSelected = selectedElementId === element.id
  const meta = ELEMENT_CATALOG.find((e) => e.type === element.type)
  const canInlineEdit = element.type === "heading" || element.type === "text"

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: element.id,
    data: {
      source: "canvas-element",
      elementId: element.id,
      sectionId,
      columnId,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => {
        e.stopPropagation()
        selectElement(sectionId, columnId, element.id)
      }}
      onDoubleClick={(e) => {
        if (!canInlineEdit) return
        e.stopPropagation()
        setEditingInline(true)
      }}
      className={`group/el relative rounded-[4px] transition-all ${
        isDragging ? "z-30 opacity-40" : ""
      } ${
        isSelected
          ? "ring-2 ring-primary ring-offset-1"
          : "hover:ring-1 hover:ring-primary/50"
      }`}
    >
      {/* Floating Figma/Elementor Element Tag + Quick Actions */}
      <div
        className={`pointer-events-none absolute -top-6 right-0 z-20 flex items-center gap-0.5 rounded-t-md bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground shadow-xs transition-opacity ${
          isSelected
            ? "pointer-events-auto opacity-100"
            : "opacity-0 group-hover/el:pointer-events-auto group-hover/el:opacity-100"
        }`}
      >
        <button
          type="button"
          aria-label={`Drag ${meta?.label || element.type}`}
          {...listeners}
          {...attributes}
          className="cursor-grab rounded p-0.5 hover:bg-white/20 active:cursor-grabbing"
        >
          <GripVertical className="size-3" />
        </button>
        <span className="px-1 font-mono text-[10px]">{meta?.component || element.type}</span>
        <button
          type="button"
          aria-label={`Duplicate ${meta?.label || element.type}`}
          onClick={(e) => {
            e.stopPropagation()
            duplicateElement(element.id)
          }}
          className="rounded p-0.5 hover:bg-white/20 cursor-pointer"
        >
          <Copy className="size-3" />
        </button>
        <button
          type="button"
          aria-label={`Delete ${meta?.label || element.type}`}
          onClick={(e) => {
            e.stopPropagation()
            deleteElement(element.id)
          }}
          className="rounded p-0.5 hover:bg-white/20 cursor-pointer"
        >
          <Trash2 className="size-3" />
        </button>
      </div>

      {/* Inline editor for double-clicked Heading/Text, else genuine @react-email/components */}
      {editingInline && canInlineEdit ? (
        <textarea
          autoFocus
          value={element.content || ""}
          onChange={(e) => updateElement(element.id, { content: e.target.value })}
          onBlur={() => setEditingInline(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditingInline(false)
          }}
          rows={element.type === "heading" ? 1 : 3}
          style={{
            fontSize: `${element.fontSize ?? 16}px`,
            fontWeight: element.fontWeight ?? "400",
            color: element.color ?? theme.textColor,
            textAlign: element.align ?? "left",
            lineHeight: element.lineHeight ?? 1.5,
          }}
          className="w-full resize-none rounded bg-primary-light/30 px-2 py-1 outline-none ring-1 ring-primary"
        />
      ) : (
        <ReactEmailElement element={element} theme={theme} interactive />
      )}
    </div>
  )
}

function DroppableColumnCell({ sectionId, column, theme, isMobile }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-col-${column.id}`,
    data: {
      target: "column",
      sectionId,
      columnId: column.id,
    },
  })

  return (
    <Column
      style={{
        width: isMobile ? "100%" : `${column.widthPct ?? 100}%`,
        display: isMobile ? "block" : undefined,
        verticalAlign: column.verticalAlign ?? "top",
        padding: isMobile ? "4px 0" : `0 ${column.paddingX ?? 8}px`,
      }}
    >
      <div
        ref={setNodeRef}
        className={`min-h-[32px] rounded-md transition-colors ${
          isOver
            ? "bg-primary-light/60 outline-2 outline-dashed outline-primary"
            : ""
        }`}
      >
        <SortableContext
          items={column.elements.map((e) => e.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.elements.length === 0 ? (
            <div className="flex min-h-[54px] items-center justify-center rounded-md border border-dashed border-border bg-neutral-background/70 px-3 py-4 text-[11px] text-neutral-sub-content">
              Drop a React Email element here
            </div>
          ) : (
            column.elements.map((el) => (
              <SortableElementNode
                key={el.id}
                sectionId={sectionId}
                columnId={column.id}
                element={el}
                theme={theme}
              />
            ))
          )}
        </SortableContext>
      </div>
    </Column>
  )
}

function SortableSectionBlock({ section, index, total, theme, isMobile }) {
  const selectedSectionId = useEmailBuilderStore((s) => s.selectedSectionId)
  const selectedElementId = useEmailBuilderStore((s) => s.selectedElementId)
  const selectSection = useEmailBuilderStore((s) => s.selectSection)
  const duplicateSection = useEmailBuilderStore((s) => s.duplicateSection)
  const deleteSection = useEmailBuilderStore((s) => s.deleteSection)
  const moveSection = useEmailBuilderStore((s) => s.moveSection)

  const isSelected = selectedSectionId === section.id && !selectedElementId

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: section.id,
    data: {
      source: "canvas-section",
      sectionId: section.id,
      index,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => {
        e.stopPropagation()
        selectSection(section.id)
      }}
      className={`group/sec relative transition-all ${
        isDragging ? "z-30 opacity-50" : ""
      } ${
        isSelected
          ? "ring-2 ring-primary ring-inset"
          : "hover:ring-1 hover:ring-primary/40 hover:ring-inset"
      }`}
    >
      {/* Elementor-style top-left section badge */}
      <div
        className={`pointer-events-none absolute left-2 top-1.5 z-20 flex items-center gap-1 rounded bg-foreground/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs transition-opacity ${
          isSelected
            ? "pointer-events-auto opacity-100 bg-primary"
            : "opacity-0 group-hover/sec:pointer-events-auto group-hover/sec:opacity-100"
        }`}
      >
        <button
          type="button"
          aria-label={`Drag section ${section.name}`}
          {...listeners}
          {...attributes}
          className="cursor-grab hover:opacity-80 active:cursor-grabbing"
        >
          <GripVertical className="size-3" />
        </button>
        <span>{section.name || "Section"}</span>
        <span className="opacity-70">· &lt;Section&gt;</span>
      </div>

      {/* Section quick actions top-right */}
      <div
        className={`pointer-events-none absolute right-2 top-1.5 z-20 flex items-center gap-0.5 rounded bg-foreground/80 px-1 py-0.5 text-white transition-opacity ${
          isSelected
            ? "pointer-events-auto opacity-100 bg-primary"
            : "opacity-0 group-hover/sec:pointer-events-auto group-hover/sec:opacity-100"
        }`}
      >
        <button
          type="button"
          aria-label="Move section up"
          disabled={index === 0}
          onClick={(e) => {
            e.stopPropagation()
            moveSection(index, index - 1)
          }}
          className="rounded p-0.5 hover:bg-white/20 disabled:opacity-40 cursor-pointer"
        >
          <ArrowUp className="size-3" />
        </button>
        <button
          type="button"
          aria-label="Move section down"
          disabled={index === total - 1}
          onClick={(e) => {
            e.stopPropagation()
            moveSection(index, index + 1)
          }}
          className="rounded p-0.5 hover:bg-white/20 disabled:opacity-40 cursor-pointer"
        >
          <ArrowDown className="size-3" />
        </button>
        <button
          type="button"
          aria-label={`Duplicate section ${section.name}`}
          onClick={(e) => {
            e.stopPropagation()
            duplicateSection(section.id)
          }}
          className="rounded p-0.5 hover:bg-white/20 cursor-pointer"
        >
          <Copy className="size-3" />
        </button>
        <button
          type="button"
          aria-label={`Delete section ${section.name}`}
          onClick={(e) => {
            e.stopPropagation()
            deleteSection(section.id)
          }}
          className="rounded p-0.5 hover:bg-white/20 cursor-pointer"
        >
          <Trash2 className="size-3" />
        </button>
      </div>

      {/* Official React Email <Section> + <Row> + <Column> */}
      <Section
        style={{
          backgroundColor: section.backgroundColor ?? theme.contentBg,
          borderCollapse: "separate",
          padding: `${section.paddingTop ?? 24}px ${
            isMobile ? Math.min(section.paddingX ?? 32, 20) : (section.paddingX ?? 32)
          }px ${section.paddingBottom ?? 24}px`,
        }}
      >
        <Row>
          {(section.columns || []).map((col) => (
            <DroppableColumnCell
              key={col.id}
              sectionId={section.id}
              column={col}
              theme={theme}
              isMobile={isMobile}
            />
          ))}
        </Row>
      </Section>
    </div>
  )
}

export default function BuilderCanvas({ device, zoom }) {
  const doc = useEmailBuilderStore((s) => s.doc)
  const clearSelection = useEmailBuilderStore((s) => s.clearSelection)
  const addSection = useEmailBuilderStore((s) => s.addSection)

  const theme = { ...DEFAULT_THEME, ...(doc?.theme || {}) }
  const layout = { ...DEFAULT_LAYOUT, ...(doc?.layout || {}) }
  const isMobile = device === "mobile"
  const canvasWidth = isMobile ? 375 : layout.containerWidth || 600

  const { setNodeRef: setCanvasDropRef, isOver: isOverCanvas } = useDroppable({
    id: "drop-canvas-root",
    data: { target: "canvas-root" },
  })

  return (
    <main
      onClick={() => clearSelection()}
      className="relative flex flex-1 flex-col items-center overflow-auto bg-[#F3F4F6] px-6 py-5"
    >
      {/* Top Figma Frame Caption matching screenshot */}
      <div
        className="mb-2.5 flex items-center gap-2 text-xs"
        style={{ width: `${Math.round(canvasWidth * (zoom / 100))}px`, maxWidth: "100%" }}
      >
        {isMobile ? (
          <Smartphone className="size-3.5 text-primary" />
        ) : (
          <Monitor className="size-3.5 text-primary" />
        )}
        <span className="font-semibold text-foreground">{doc?.name || "Untitled Template"}</span>
        <span className="text-neutral-sub-content">
          · {canvasWidth}px {isMobile ? "mobile" : "desktop"}
        </span>
      </div>

      {/* Zoomable Email Artboard */}
      <div
        style={{
          width: `${canvasWidth}px`,
          transform: `scale(${zoom / 100})`,
          transformOrigin: "top center",
        }}
        className="transition-all duration-150"
      >
        <div
          ref={setCanvasDropRef}
          style={{
            backgroundColor: theme.bodyBg,
            fontFamily: theme.fontFamily,
            padding: `${layout.bodyPaddingY ?? 24}px 16px`,
          }}
          className={`min-h-[560px] rounded-xl border bg-white shadow-sm transition-colors ${
            isOverCanvas ? "border-primary ring-2 ring-primary/30" : "border-border"
          }`}
        >
          <Container
            style={{
              maxWidth: `${canvasWidth}px`,
              width: "100%",
              margin: "0 auto",
              backgroundColor: theme.contentBg,
              overflow: "hidden",
              borderRadius: "4px",
              boxShadow: "0 1px 3px rgba(16, 24, 40, 0.06)",
            }}
          >
            <SortableContext
              items={(doc?.sections || []).map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {(doc?.sections || []).length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-20 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Your React Email canvas is empty
                  </p>
                  <p className="max-w-[300px] text-xs text-neutral-content">
                    Drag any React Email element, block, or section from the left sidebar — or
                    add a section below.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    className="gap-1.5"
                    onClick={(e) => {
                      e.stopPropagation()
                      addSection("one-col")
                    }}
                  >
                    <Plus className="size-3.5" />
                    Add Section
                  </Button>
                </div>
              ) : (
                (doc?.sections || []).map((sec, idx) => (
                  <SortableSectionBlock
                    key={sec.id}
                    section={sec}
                    index={idx}
                    total={doc.sections.length}
                    theme={theme}
                    isMobile={isMobile}
                  />
                ))
              )}
            </SortableContext>
          </Container>

          {/* Elementor-style Append Section Trigger */}
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 border-dashed bg-card/80 text-xs text-neutral-content hover:border-primary hover:text-primary"
              onClick={(e) => {
                e.stopPropagation()
                addSection("one-col")
              }}
            >
              <Plus className="size-3.5" />
              Add React Email Section
            </Button>
          </div>
        </div>
      </div>
    </main>
  )
}
