import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  cloneDoc,
  createElement,
  createSection,
  DEFAULT_SAMPLE_VARS,
  deleteElementInSections,
  duplicateElementInSections,
  findElementLocation,
  insertElementIntoColumn,
  moveElementBetweenColumns,
  reorderSectionList,
  setSectionColumnRatios,
  uid,
  updateElementInSections,
} from "./emailModel"
import { buildBoldPromoHeroTemplate, buildStarterTemplates } from "./emailTemplatesData"

const MAX_HISTORY = 40

const initialTemplates = buildStarterTemplates()

export const useEmailBuilderStore = create(
  persist(
    (set, get) => ({
      templates: initialTemplates,
      doc: cloneDoc(initialTemplates[0]),
      savedSignature: JSON.stringify(initialTemplates[0]),
      past: [],
      future: [],
      versions: [
        {
          id: "ver_init",
          label: "Initial version",
          timestamp: new Date().toISOString(),
          snapshot: cloneDoc(initialTemplates[0]),
        },
      ],
      selectedSectionId: null,
      selectedColumnId: null,
      selectedElementId: null,
      inspectorTab: "email", // "design" | "email" | "theme"
      sampleVars: { ...DEFAULT_SAMPLE_VARS },
      customAssets: [],

      _commit: (nextDoc, extra = {}) =>
        set((state) => ({
          past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneDoc(state.doc)],
          future: [],
          doc: nextDoc,
          ...extra,
        })),

      loadTemplateById: (templateId) => {
        const state = get()
        if (!templateId || templateId === "new") {
          const fresh = cloneDoc(buildBoldPromoHeroTemplate())
          fresh.id = uid("tpl")
          fresh.templateType = "Custom"
          fresh.updatedAt = new Date().toISOString()
          set({
            doc: fresh,
            savedSignature: JSON.stringify(fresh),
            past: [],
            future: [],
            selectedSectionId: null,
            selectedColumnId: null,
            selectedElementId: null,
            inspectorTab: "email",
            versions: [
              {
                id: uid("ver"),
                label: "Opened template",
                timestamp: new Date().toISOString(),
                snapshot: cloneDoc(fresh),
              },
            ],
          })
          return
        }

        const existing = state.templates.find((t) => t.id === templateId)
        const target = cloneDoc(existing || buildBoldPromoHeroTemplate())
        set({
          doc: target,
          savedSignature: JSON.stringify(target),
          past: [],
          future: [],
          selectedSectionId: null,
          selectedColumnId: null,
          selectedElementId: null,
          inspectorTab: "email",
          versions: [
            {
              id: uid("ver"),
              label: "Loaded saved version",
              timestamp: new Date().toISOString(),
              snapshot: cloneDoc(target),
            },
          ],
        })
      },

      applyStarterTemplate: (starter) => {
        const next = cloneDoc(starter)
        next.id = get().doc?.id || uid("tpl")
        next.updatedAt = new Date().toISOString()
        get()._commit(next, {
          selectedSectionId: null,
          selectedColumnId: null,
          selectedElementId: null,
          inspectorTab: "email",
        })
      },

      setInspectorTab: (tab) => set({ inspectorTab: tab }),

      selectSection: (sectionId) =>
        set({
          selectedSectionId: sectionId,
          selectedColumnId: null,
          selectedElementId: null,
          inspectorTab: sectionId ? "design" : "email",
        }),

      selectElement: (sectionId, columnId, elementId) =>
        set({
          selectedSectionId: sectionId,
          selectedColumnId: columnId,
          selectedElementId: elementId,
          inspectorTab: elementId ? "design" : "email",
        }),

      clearSelection: () =>
        set({
          selectedSectionId: null,
          selectedColumnId: null,
          selectedElementId: null,
        }),

      updateDocMeta: (patch) => {
        const next = { ...get().doc, ...patch }
        get()._commit(next)
      },

      updateTheme: (patch) => {
        const doc = get().doc
        const next = { ...doc, theme: { ...doc.theme, ...patch } }
        get()._commit(next)
      },

      updateLayout: (patch) => {
        const doc = get().doc
        const next = { ...doc, layout: { ...doc.layout, ...patch } }
        get()._commit(next)
      },

      addSection: (preset = "one-col", atIndex = null, customSection = null) => {
        const doc = get().doc
        const newSec = customSection ? cloneDoc(customSection) : createSection(preset)
        if (!newSec.id) newSec.id = uid("sec")
        const nextSections = [...doc.sections]
        if (atIndex === null || atIndex < 0 || atIndex > nextSections.length) {
          nextSections.push(newSec)
        } else {
          nextSections.splice(atIndex, 0, newSec)
        }
        get()._commit(
          { ...doc, sections: nextSections },
          {
            selectedSectionId: newSec.id,
            selectedColumnId: newSec.columns[0]?.id || null,
            selectedElementId: null,
            inspectorTab: "design",
          }
        )
        return newSec.id
      },

      updateSection: (sectionId, patch) => {
        const doc = get().doc
        const nextSections = doc.sections.map((s) =>
          s.id === sectionId ? { ...s, ...patch } : s
        )
        get()._commit({ ...doc, sections: nextSections })
      },

      setSectionColumns: (sectionId, ratios) => {
        const doc = get().doc
        const nextSections = setSectionColumnRatios(doc.sections, sectionId, ratios)
        get()._commit({ ...doc, sections: nextSections })
      },

      duplicateSection: (sectionId) => {
        const doc = get().doc
        const idx = doc.sections.findIndex((s) => s.id === sectionId)
        if (idx === -1) return
        const copy = cloneDoc(doc.sections[idx])
        copy.id = uid("sec")
        copy.name = `${copy.name} (Copy)`
        copy.columns = copy.columns.map((c) => ({
          ...c,
          id: uid("col"),
          elements: c.elements.map((e) => ({ ...e, id: uid("el") })),
        }))
        const nextSections = [...doc.sections]
        nextSections.splice(idx + 1, 0, copy)
        get()._commit(
          { ...doc, sections: nextSections },
          {
            selectedSectionId: copy.id,
            selectedColumnId: null,
            selectedElementId: null,
            inspectorTab: "design",
          }
        )
      },

      deleteSection: (sectionId) => {
        const doc = get().doc
        const nextSections = doc.sections.filter((s) => s.id !== sectionId)
        get()._commit(
          { ...doc, sections: nextSections },
          {
            selectedSectionId: null,
            selectedColumnId: null,
            selectedElementId: null,
            inspectorTab: "email",
          }
        )
      },

      moveSection: (fromIndex, toIndex) => {
        const doc = get().doc
        const nextSections = reorderSectionList(doc.sections, fromIndex, toIndex)
        get()._commit({ ...doc, sections: nextSections })
      },

      insertElement: (type, targetSectionId = null, targetColumnId = null, targetIndex = null, overrides = {}) => {
        const state = get()
        const doc = state.doc
        const el = createElement(type, overrides)

        let secId = targetSectionId || state.selectedSectionId
        let colId = targetColumnId || state.selectedColumnId
        let idx = targetIndex

        if (!secId || !doc.sections.some((s) => s.id === secId)) {
          if (doc.sections.length === 0) {
            const freshSec = createSection("one-col", {
              columns: [{ id: uid("col"), widthPct: 100, verticalAlign: "top", paddingX: 0, elements: [el] }],
            })
            state._commit(
              { ...doc, sections: [freshSec] },
              {
                selectedSectionId: freshSec.id,
                selectedColumnId: freshSec.columns[0].id,
                selectedElementId: el.id,
                inspectorTab: "design",
              }
            )
            return el.id
          }
          const lastContentSec = doc.sections[Math.min(1, doc.sections.length - 1)]
          secId = lastContentSec.id
          colId = lastContentSec.columns[0].id
        } else {
          const sec = doc.sections.find((s) => s.id === secId)
          if (!colId || !sec.columns.some((c) => c.id === colId)) {
            colId = sec.columns[0].id
          }
          if (idx === null && state.selectedElementId) {
            const loc = findElementLocation(doc.sections, state.selectedElementId)
            if (loc && loc.section.id === secId && loc.column.id === colId) {
              idx = loc.elementIndex + 1
            }
          }
        }

        const nextSections = insertElementIntoColumn(doc.sections, secId, colId, el, idx)
        state._commit(
          { ...doc, sections: nextSections },
          {
            selectedSectionId: secId,
            selectedColumnId: colId,
            selectedElementId: el.id,
            inspectorTab: "design",
          }
        )
        return el.id
      },

      updateElement: (elementId, patch) => {
        const doc = get().doc
        const nextSections = updateElementInSections(doc.sections, elementId, patch)
        get()._commit({ ...doc, sections: nextSections })
      },

      duplicateElement: (elementId) => {
        const doc = get().doc
        const loc = findElementLocation(doc.sections, elementId)
        if (!loc) return
        const { sections: nextSections, newElementId } = duplicateElementInSections(doc.sections, elementId)
        get()._commit(
          { ...doc, sections: nextSections },
          {
            selectedSectionId: loc.section.id,
            selectedColumnId: loc.column.id,
            selectedElementId: newElementId,
            inspectorTab: "design",
          }
        )
      },

      deleteElement: (elementId) => {
        const doc = get().doc
        const nextSections = deleteElementInSections(doc.sections, elementId)
        get()._commit(
          { ...doc, sections: nextSections },
          {
            selectedElementId: null,
          }
        )
      },

      moveElement: (elementId, targetSectionId, targetColumnId, targetIndex = null) => {
        const doc = get().doc
        const nextSections = moveElementBetweenColumns(
          doc.sections,
          elementId,
          targetSectionId,
          targetColumnId,
          targetIndex
        )
        get()._commit(
          { ...doc, sections: nextSections },
          {
            selectedSectionId: targetSectionId,
            selectedColumnId: targetColumnId,
            selectedElementId: elementId,
          }
        )
      },

      moveElementByOffset: (elementId, offset) => {
        const doc = get().doc
        const loc = findElementLocation(doc.sections, elementId)
        if (!loc) return
        const targetIdx = loc.elementIndex + offset
        if (targetIdx < 0 || targetIdx >= loc.column.elements.length) return
        const nextSections = doc.sections.map((sec) => {
          if (sec.id !== loc.section.id) return sec
          return {
            ...sec,
            columns: sec.columns.map((col) => {
              if (col.id !== loc.column.id) return col
              const next = [...col.elements]
              const [moved] = next.splice(loc.elementIndex, 1)
              next.splice(targetIdx, 0, moved)
              return { ...col, elements: next }
            }),
          }
        })
        get()._commit({ ...doc, sections: nextSections })
      },

      undo: () =>
        set((state) => {
          if (state.past.length === 0) return state
          const previous = state.past[state.past.length - 1]
          return {
            past: state.past.slice(0, -1),
            future: [cloneDoc(state.doc), ...state.future],
            doc: previous,
          }
        }),

      redo: () =>
        set((state) => {
          if (state.future.length === 0) return state
          const next = state.future[0]
          return {
            past: [...state.past, cloneDoc(state.doc)],
            future: state.future.slice(1),
            doc: next,
          }
        }),

      setSampleVar: (key, value) =>
        set((state) => ({
          sampleVars: { ...state.sampleVars, [key]: value },
        })),

      addCustomAsset: (asset) =>
        set((state) => ({
          customAssets: [asset, ...state.customAssets],
        })),

      saveCurrentTemplate: (label = "Saved checkpoint") => {
        const state = get()
        const stamped = {
          ...cloneDoc(state.doc),
          updatedAt: new Date().toISOString(),
        }
        const exists = state.templates.some((t) => t.id === stamped.id)
        const nextTemplates = exists
          ? state.templates.map((t) => (t.id === stamped.id ? stamped : t))
          : [stamped, ...state.templates]

        set({
          doc: stamped,
          templates: nextTemplates,
          savedSignature: JSON.stringify(stamped),
          versions: [
            {
              id: uid("ver"),
              label,
              timestamp: stamped.updatedAt,
              snapshot: cloneDoc(stamped),
            },
            ...state.versions.slice(0, 14),
          ],
        })
        return stamped
      },

      restoreVersion: (versionId) => {
        const state = get()
        const ver = state.versions.find((v) => v.id === versionId)
        if (!ver) return
        state._commit(cloneDoc(ver.snapshot), {
          selectedSectionId: null,
          selectedColumnId: null,
          selectedElementId: null,
        })
      },

      toggleTemplateFavorite: (templateId) =>
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === templateId ? { ...t, favorite: !t.favorite } : t
          ),
        })),

      duplicateSavedTemplate: (templateId) => {
        const state = get()
        const src = state.templates.find((t) => t.id === templateId)
        if (!src) return null
        const copy = cloneDoc(src)
        copy.id = uid("tpl")
        copy.name = `${src.name} (Copy)`
        copy.templateType = "Custom"
        copy.updatedAt = new Date().toISOString()
        set({ templates: [copy, ...state.templates] })
        return copy
      },

      deleteSavedTemplate: (templateId) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== templateId),
        })),
    }),
    {
      name: "crm-react-email-templates-v1",
      partialize: (state) => ({
        templates: state.templates,
        sampleVars: state.sampleVars,
        customAssets: state.customAssets,
      }),
    }
  )
)
