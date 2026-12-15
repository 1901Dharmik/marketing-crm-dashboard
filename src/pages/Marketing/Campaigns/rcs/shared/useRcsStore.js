import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  INITIAL_RCS_CAMPAIGNS,
  INITIAL_RCS_TEMPLATES,
  RCS_FORMAT_LABELS,
} from "./rcsData"

export const useRcsStore = create(
  persist(
    (set) => ({
      credits: 4820.5,
      campaigns: INITIAL_RCS_CAMPAIGNS,
      templates: INITIAL_RCS_TEMPLATES,

      addCampaign: (campaign) =>
        set((state) => {
          const next = {
            id: `rcs-cmp-${Date.now()}`,
            name: campaign.name || "Untitled RCS Campaign",
            type: campaign.type || "One-time",
            format: campaign.format || "rich_card",
            formatLabel: RCS_FORMAT_LABELS[campaign.format] || "Rich Card",
            audience: campaign.audience ?? "200",
            schedule: campaign.schedule || "Just now",
            status: campaign.status || "Scheduled",
            results: campaign.results || "—",
            action:
              campaign.status === "Draft"
                ? "Continue editing"
                : campaign.status === "Scheduled"
                  ? "View"
                  : "View performance",
            creditsNote: campaign.creditsNote,
            creditsWarning: Boolean(campaign.creditsWarning),
          }
          const deducted = Number(campaign.creditsUsed) || 0
          return {
            campaigns: [next, ...state.campaigns],
            credits: Math.max(0, Number((state.credits - deducted).toFixed(1))),
          }
        }),

      duplicateCampaign: (id) =>
        set((state) => {
          const src = state.campaigns.find((c) => c.id === id)
          if (!src) return state
          const copy = {
            ...src,
            id: `rcs-cmp-${Date.now()}`,
            name: `${src.name} (Copy)`,
            status: "Draft",
            results: "—",
            action: "Continue editing",
            creditsWarning: false,
            creditsNote: undefined,
          }
          return { campaigns: [copy, ...state.campaigns] }
        }),

      deleteCampaign: (id) =>
        set((state) => ({
          campaigns: state.campaigns.filter((c) => c.id !== id),
        })),

      topUpCredits: (amount = 1000) =>
        set((state) => ({
          credits: Number((state.credits + amount).toFixed(1)),
          campaigns: state.campaigns.map((c) =>
            c.creditsWarning
              ? {
                  ...c,
                  creditsWarning: false,
                  creditsNote: `${amount + 24} credits remaining`,
                  action: "View performance",
                }
              : c
          ),
        })),

      addTemplate: (template) =>
        set((state) => {
          const next = {
            id: `rcs-tpl-${Date.now()}`,
            name: template.name || "Untitled RCS Template",
            format: template.format || "rich_card",
            orientation: template.orientation || "vertical",
            thumbnailAlignment: template.thumbnailAlignment || "left",
            carouselCardWidth: template.carouselCardWidth || "medium",
            cardTitle: template.cardTitle || "",
            body: template.body || "",
            category: template.category || "Promotional",
            status: template.status || "Pending",
            created: template.created || "Just now",
            media: template.media || null,
            carouselCards: template.carouselCards || [],
            actions: template.actions || [],
            quickReplies: template.quickReplies || [],
            smsFallback: template.smsFallback || "",
            variables: template.variables || [],
          }
          return { templates: [next, ...state.templates] }
        }),

      duplicateTemplate: (id) =>
        set((state) => {
          const src = state.templates.find((t) => t.id === id)
          if (!src) return state
          const copy = {
            ...src,
            id: `rcs-tpl-${Date.now()}`,
            name: `${src.name} (Copy)`,
            status: "Pending",
            created: "Just now",
          }
          return { templates: [copy, ...state.templates] }
        }),

      deleteTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),
    }),
    {
      name: "crm-rcs-campaigns-v1",
    }
  )
)
