import { useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { toast } from "sonner"
import {
  extractVariablesWithCounts,
  findElementLocation,
  runPreSendChecks,
} from "./emailModel"
import { REACT_EMAIL_BLOCKS } from "./emailTemplatesData"
import { useEmailBuilderStore } from "./useEmailBuilderStore"
import BuilderTopBar from "./components/BuilderTopBar"
import BuilderLeftSidebar from "./components/BuilderLeftSidebar"
import BuilderCanvas from "./components/BuilderCanvas"
import BuilderRightInspector from "./components/BuilderRightInspector"
import PreviewExportModal from "./components/PreviewExportModal"

export default function ReactEmailBuilderPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { templateId } = useParams()

  const doc = useEmailBuilderStore((s) => s.doc)
  const savedSignature = useEmailBuilderStore((s) => s.savedSignature)
  const loadTemplateById = useEmailBuilderStore((s) => s.loadTemplateById)
  const insertElement = useEmailBuilderStore((s) => s.insertElement)
  const addSection = useEmailBuilderStore((s) => s.addSection)
  const moveSection = useEmailBuilderStore((s) => s.moveSection)
  const moveElement = useEmailBuilderStore((s) => s.moveElement)
  const undo = useEmailBuilderStore((s) => s.undo)
  const redo = useEmailBuilderStore((s) => s.redo)
  const saveCurrentTemplate = useEmailBuilderStore((s) => s.saveCurrentTemplate)

  const [device, setDevice] = useState("desktop")
  const [zoom, setZoom] = useState(100)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [activeDragLabel, setActiveDragLabel] = useState("")

  // Load requested template when entering builder
  useEffect(() => {
    const requestedId = templateId || location.state?.templateId || null
    if (requestedId) {
      loadTemplateById(requestedId)
    }
  }, [templateId, location.state, loadTemplateById])

  // Keyboard shortcuts (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+S)
  useEffect(() => {
    const onKeyDown = (e) => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const tag = document.activeElement?.tagName
      const inField = tag === "INPUT" || tag === "TEXTAREA"

      if (e.key.toLowerCase() === "s") {
        e.preventDefault()
        saveCurrentTemplate("Keyboard save")
        toast.success("Template saved")
        return
      }
      if (!inField && e.key.toLowerCase() === "z") {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [undo, redo, saveCurrentTemplate])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  )

  const variables = useMemo(() => extractVariablesWithCounts(doc), [doc])
  const preSendIssues = useMemo(() => runPreSendChecks(doc), [doc])
  const isDirty = useMemo(
    () => JSON.stringify(doc) !== savedSignature,
    [doc, savedSignature]
  )

  const handleDragStart = (event) => {
    const data = event.active?.data?.current
    setActiveDragLabel(data?.label || data?.elementType || "React Email Block")
  }

  const handleDragEnd = (event) => {
    setActiveDragLabel("")
    const { active, over } = event
    if (!over) return

    const activeData = active.data?.current
    const overData = over.data?.current

    // 1. Dropping a new React Email Element from left palette
    if (activeData?.source === "palette-element") {
      if (overData?.target === "column") {
        insertElement(activeData.elementType, overData.sectionId, overData.columnId, null)
      } else if (overData?.source === "canvas-element") {
        const loc = findElementLocation(doc.sections, overData.elementId)
        if (loc) {
          insertElement(
            activeData.elementType,
            loc.section.id,
            loc.column.id,
            loc.elementIndex + 1
          )
        } else {
          insertElement(activeData.elementType)
        }
      } else if (overData?.source === "canvas-section") {
        const sec = doc.sections.find((s) => s.id === overData.sectionId)
        if (sec) insertElement(activeData.elementType, sec.id, sec.columns[0]?.id, null)
      } else {
        insertElement(activeData.elementType)
      }
      toast.success(`Dropped <${activeData.label}> onto canvas`)
      return
    }

    // 2. Dropping a pre-built React Email Block
    if (activeData?.source === "palette-block") {
      const blk = REACT_EMAIL_BLOCKS.find((b) => b.id === activeData.blockId)
      if (!blk) return
      const targetIndex =
        overData?.source === "canvas-section" ? overData.index + 1 : null
      addSection("one-col", targetIndex, blk.create())
      toast.success(`Added "${blk.name}" block`)
      return
    }

    // 3. Dropping a React Email Section preset
    if (activeData?.source === "palette-section") {
      const targetIndex =
        overData?.source === "canvas-section" ? overData.index + 1 : null
      addSection(activeData.presetId, targetIndex)
      toast.success(`Added ${activeData.label} section`)
      return
    }

    // 4. Reordering Sections inside canvas
    if (activeData?.source === "canvas-section") {
      const fromIdx = doc.sections.findIndex((s) => s.id === active.id)
      const toIdx = doc.sections.findIndex(
        (s) => s.id === (overData?.sectionId || over.id)
      )
      if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
        moveSection(fromIdx, toIdx)
      }
      return
    }

    // 5. Reordering / Moving Elements across or within columns
    if (activeData?.source === "canvas-element") {
      if (active.id === over.id) return
      if (overData?.source === "canvas-element") {
        const targetLoc = findElementLocation(doc.sections, overData.elementId)
        if (targetLoc) {
          moveElement(
            activeData.elementId,
            targetLoc.section.id,
            targetLoc.column.id,
            targetLoc.elementIndex
          )
        }
      } else if (overData?.target === "column") {
        moveElement(activeData.elementId, overData.sectionId, overData.columnId, null)
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
        <BuilderTopBar
          device={device}
          onDeviceChange={setDevice}
          zoom={zoom}
          onZoomChange={setZoom}
          variables={variables}
          preSendIssues={preSendIssues}
          isDirty={isDirty}
          onOpenPreview={() => setPreviewOpen(true)}
          onBack={() => navigate("/marketing/templates/email")}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <BuilderLeftSidebar />
          <BuilderCanvas device={device} zoom={zoom} />
          <BuilderRightInspector variables={variables} />
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeDragLabel ? (
          <div className="rounded-lg border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg">
            {activeDragLabel}
          </div>
        ) : null}
      </DragOverlay>

      <PreviewExportModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        variables={variables}
      />
    </DndContext>
  )
}
