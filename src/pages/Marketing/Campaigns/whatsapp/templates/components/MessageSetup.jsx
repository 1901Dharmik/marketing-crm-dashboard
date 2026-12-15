import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bold, Italic, Strikethrough, CornerDownLeft, Plus, X, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { markdownToHtml, htmlToMarkdown } from "@/pages/Marketing/Campaigns/whatsapp/shared/utils"
import HowVariablesWork from "./HowVariablesWork"
import EmojiPickerButton from "./EmojiPickerButton"

const VAR_OPTIONS = [
  "customer_name",
  "restaurant_name",
  "offer_value",
  "start_date",
  "end_date",
  "Custom",
]

const VAR_SAMPLES = {
  customer_name: "John",
  restaurant_name: "Pizza Hub",
  offer_value: "10",
  start_date: "2026-08-01",
  end_date: "2026-08-31",
  Custom: "",
}

export default function MessageSetup({ formData = {}, setFormData }) {
  const editorRef = useRef(null)
  const savedRangeRef = useRef(null)
  const [showVariablesHelp, setShowVariablesHelp] = useState(false)

  const vars = formData.variables ?? []
  const bodyMd = formData.body ?? ""

  const set = (patch) => setFormData((prev) => ({ ...prev, ...patch }))
  const setVar = (patch) =>
    setFormData((prev) => ({ ...prev, variables: patch(prev.variables ?? []) }))

  // Save current selection if it is inside editor
  const saveSelection = () => {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0 && editorRef.current) {
      const range = sel.getRangeAt(0)
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange()
      }
    }
  }

  // Restore selection or default to end of editor
  const restoreSelection = () => {
    const editor = editorRef.current
    if (!editor) return null

    editor.focus()
    const sel = window.getSelection()

    if (
      savedRangeRef.current &&
      editor.contains(savedRangeRef.current.commonAncestorContainer)
    ) {
      sel.removeAllRanges()
      sel.addRange(savedRangeRef.current)
      return savedRangeRef.current
    }

    // Default: place cursor at end of editor
    const range = document.createRange()
    range.selectNodeContents(editor)
    range.collapse(false)
    sel.removeAllRanges()
    sel.addRange(range)
    savedRangeRef.current = range.cloneRange()
    return range
  }

  // Check if cursor is at the start or end of text
  const getCursorBoundaries = () => {
    const editor = editorRef.current
    if (!editor) return { atStart: true, atEnd: true, empty: true }

    const text = (editor.innerText || editor.textContent || "").replace(/\r/g, "")
    const trimmed = text.trim()
    if (!trimmed) return { atStart: true, atEnd: true, empty: true }

    const sel = window.getSelection()
    let range = savedRangeRef.current
    if (!range && sel && sel.rangeCount > 0) {
      const current = sel.getRangeAt(0)
      if (editor.contains(current.commonAncestorContainer)) {
        range = current
      }
    }

    if (!range) {
      // Default cursor is at end
      return { atStart: false, atEnd: true, empty: false }
    }

    // Check text before the cursor
    const preRange = document.createRange()
    preRange.selectNodeContents(editor)
    preRange.setEnd(range.startContainer, range.startOffset)
    const textBefore = preRange.toString().trim()

    // Check text after the cursor
    const postRange = document.createRange()
    postRange.selectNodeContents(editor)
    postRange.setStart(range.endContainer, range.endOffset)
    const textAfter = postRange.toString().trim()

    return {
      atStart: textBefore.length === 0,
      atEnd: textAfter.length === 0,
      empty: false,
    }
  }

  // HTML → Markdown save
  const handleInput = () => {
    saveSelection()
    const html = editorRef.current ? editorRef.current.innerHTML : ""
    const md = htmlToMarkdown(html)
    // Auto-sync: any {{N}} typed or inserted gets matching parameter rows
    setFormData((prev) => {
      const existing = prev.variables ?? []
      const nums = [...md.matchAll(/\{\{(\d+)\}\}/g)].map((m) => parseInt(m[1], 10))
      const need = Math.max(0, ...nums)
      const rows = [...existing]
      if (rows.length > need) {
        rows.splice(need)
      }
      for (let n = rows.length + 1; n <= need; n++) {
        const used = new Set(rows.map((r) => r.label))
        const label = VAR_OPTIONS.find((o) => !used.has(o)) ?? VAR_OPTIONS[0]
        rows.push({ id: crypto.randomUUID(), label, value: VAR_SAMPLES[label] ?? "" })
      }
      return { ...prev, body: md, variables: rows }
    })
  }

  // Sync editor HTML when body changes externally (only if markdown actually differs)
  useEffect(() => {
    if (editorRef.current) {
      const currentMd = htmlToMarkdown(editorRef.current.innerHTML)
      if (currentMd !== bodyMd) {
        editorRef.current.innerHTML = markdownToHtml(bodyMd)
      }
    }
  }, [bodyMd])

  // Track selection changes within editor
  useEffect(() => {
    const handleSelectionChange = () => {
      if (document.activeElement === editorRef.current) {
        saveSelection()
      }
    }
    document.addEventListener("selectionchange", handleSelectionChange)
    return () => document.removeEventListener("selectionchange", handleSelectionChange)
  }, [])

  const insertTextAtCursor = (text) => {
    const editor = editorRef.current
    if (!editor) return

    const range = restoreSelection()
    if (!range) return

    // Try execCommand first (preserves undo/redo history in contentEditable)
    const success = document.execCommand("insertText", false, text)
    if (!success) {
      // DOM Range fallback
      range.deleteContents()
      const textNode = document.createTextNode(text)
      range.insertNode(textNode)
      range.setStartAfter(textNode)
      range.setEndAfter(textNode)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }

    saveSelection()
    handleInput()
  }

  const exec = (cmd, val) => {
    restoreSelection()
    document.execCommand(cmd, false, val)
    saveSelection()
    handleInput()
  }

  const addVariable = () => {
    const { atStart, atEnd, empty } = getCursorBoundaries()

    if (empty) {
      toast.error("Variables cannot be placed at the start or end of the message. Please write some text first.")
      return
    }
    if (atStart) {
      toast.error("Variables cannot be placed at the start of the message body.")
      return
    }
    if (atEnd) {
      toast.error("Variables cannot be placed at the end of the message body. Please add text after it.")
      return
    }

    const currentNums = [...bodyMd.matchAll(/\{\{(\d+)\}\}/g)].map((m) => parseInt(m[1], 10))
    const nextNum = currentNums.length > 0 ? Math.max(...currentNums) + 1 : (vars.length + 1)

    insertTextAtCursor(`{{${nextNum}}}`)
  }

  const updateVar = (id, patch) =>
    setVar((vs) => vs.map((v) => (v.id === id ? { ...v, ...patch } : v)))

  // Changing the variable type also resets its sample value so preview stays in sync
  const selectVarLabel = (id, label) =>
    setVar((vs) =>
      vs.map((v) =>
        v.id === id ? { ...v, label, value: VAR_SAMPLES[label] ?? v.value } : v
      )
    )

  const removeVar = (id) => {
    const idx = vars.findIndex((v) => v.id === id)
    if (idx === -1) return
    const removed = idx + 1
    // remove this variable's placeholders from the body and renumber the rest
    const renumbered = (formData.body ?? "")
      .replace(/\{\{(\d+)\}\}/g, (m, n) => {
        const num = parseInt(n, 10)
        if (num === removed) return ""
        if (num > removed) return `{{${num - 1}}}`
        return m
      })
    setFormData((prev) => ({
      ...prev,
      variables: (prev.variables ?? []).filter((v) => v.id !== id),
      body: renumbered,
    }))
  }

  // Real-time validation for body variables
  const trimmedBody = (formData.body ?? "").trim()
  const startsWithVar = /^\s*\{\{\d+\}\}/.test(trimmedBody)
  const endsWithVar = /\{\{\d+\}\}\s*$/.test(trimmedBody)

  let bodyValidationError = ""
  if (trimmedBody.length > 0) {
    if (startsWithVar && endsWithVar && !trimmedBody.replace(/\{\{\d+\}\}/g, "").trim()) {
      bodyValidationError = "Variables cannot be the only content in the message body."
    } else if (startsWithVar) {
      bodyValidationError = "Variables cannot be placed at the start of the message body."
    } else if (endsWithVar) {
      bodyValidationError = "Variables cannot be placed at the end of the message body."
    }
  }

  return (
    <div className="flex flex-col gap-[30px]">
      <h2 className="text-xl font-semibold text-black">Message Setup</h2>

      {/* Tip Banner */}
      <div className="bg-[#F2F2F2] flex gap-2 items-start p-4 rounded-lg w-full">
        <img src="/whatsapp/lightbulb02.svg" alt="" className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="text-sm text-black leading-5">
          The pre-filled setup is just for your reference. You can edit and create your own message template.
        </p>
      </div>

      <div className="flex flex-col gap-6 w-full">
        {/* Template Header */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-sm font-semibold text-black">Template Header</label>
          <Input
            value={formData.header ?? ""}
            onChange={(e) => set({ header: e.target.value })}
            placeholder="Sample Template"
            className="h-[34px] rounded-[7px] border-[#D2D6DB] bg-white text-sm"
          />
        </div>

        {/* Template Body */}
        <div className="flex flex-col gap-3 w-full">
          <div className="flex items-center justify-between w-full">
            <label className="flex items-start text-sm font-semibold text-black">
              Template Body
              <span className="text-[#D92D20] text-xs ml-0.5">*</span>
            </label>
            <div className="flex items-center gap-2">
              {/* Emoji */}
              <EmojiPickerButton onEmojiSelect={insertTextAtCursor} />
              {/* Bold */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  exec("bold")
                }}
                className="size-[34px] flex items-center justify-center bg-white border border-[#D2D6DB] rounded-lg hover:bg-gray-50"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              {/* Italic */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  exec("italic")
                }}
                className="size-[34px] flex items-center justify-center bg-white border border-[#D2D6DB] rounded-lg hover:bg-gray-50"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              {/* Strikethrough */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  exec("strikeThrough")
                }}
                className="size-[34px] flex items-center justify-center bg-white border border-[#D2D6DB] rounded-lg hover:bg-gray-50"
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </button>
              {/* New line */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  exec("insertLineBreak")
                }}
                className="size-[34px] flex items-center justify-center bg-white border border-[#D2D6DB] rounded-lg hover:bg-gray-50"
                title="New line"
              >
                <CornerDownLeft className="w-4 h-4" />
              </button>
              {/* Add variable */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  addVariable()
                }}
                className="h-[34px] flex items-center gap-1.5 px-3.5 bg-white border border-[#D2D6DB] rounded-lg text-xs font-medium text-black hover:bg-gray-50"
              >
                <Plus className="w-4 h-4" />
                Add variable
              </button>
            </div>
          </div>

          {/* contentEditable Editor */}
          <div
            className={`w-full bg-white border rounded-lg transition-colors ${
              bodyValidationError
                ? "border-[#D92D20] focus-within:border-[#D92D20]"
                : "border-[#D2D6DB] focus-within:border-[#3A84EC]"
            }`}
          >
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onKeyUp={saveSelection}
              onMouseUp={saveSelection}
              onSelect={saveSelection}
              onBlur={saveSelection}
              className="min-h-[154px] p-3 text-sm outline-none rounded-lg whitespace-pre-wrap"
            />
          </div>

          {/* Inline Validation Error */}
          {bodyValidationError && (
            <div className="flex items-center gap-1.5 text-xs text-[#D92D20]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{bodyValidationError}</span>
            </div>
          )}

          {/* How variables work link */}
          <button
            type="button"
            onClick={() => setShowVariablesHelp(true)}
            className="text-sm text-[#3A84EC] underline text-left w-fit"
          >
            How variables work?
          </button>
        </div>

        {/* Parameters & Sample Values */}
        <div className="flex flex-col gap-4 w-full">
          <label className="flex items-start text-sm font-semibold text-black">
            Parameters &amp; Sample Values
            <span className="text-[#D92D20] text-xs ml-0.5">*</span>
          </label>

          <div className="flex flex-col gap-3 w-full">
            {vars.map((v, i) => (
              <div key={v.id} className="flex flex-col gap-2 w-full">
                <span className="text-sm font-semibold text-black">{`{{${i + 1}}}`}</span>
                <div className="flex items-center gap-4 w-full">
                  <Select
                    value={v.label}
                    onValueChange={(val) => selectVarLabel(v.id, val)}
                  >
                    <SelectTrigger className="flex-1 h-[34px] rounded-lg border-[#D2D6DB] bg-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VAR_OPTIONS.map((o) => (
                        <SelectItem
                          key={o}
                          value={o}
                          className={o === "Custom" ? "bg-[#EEF5FF] text-[#3A84EC]" : ""}
                        >
                          {o}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex-1">
                    <Input
                      value={v.value}
                      onChange={(e) => updateVar(v.id, { value: e.target.value })}
                      className="h-[34px] rounded-[7px] border-[#D9D9D9] bg-[#F5F5F5] text-sm text-[#979797]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVar(v.id)}
                    className="size-5 shrink-0 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How variables work drawer */}
      <HowVariablesWork
        open={showVariablesHelp}
        onClose={() => setShowVariablesHelp(false)}
        formData={formData}
      />
    </div>
  )
}
