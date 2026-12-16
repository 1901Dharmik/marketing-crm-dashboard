import { useMemo, useState } from "react";
import { Check, Layers, Search, X } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { REACT_EMAIL_CATEGORIES } from "../reactEmailCatalog";

const GROUPS = [
  { id: "All", label: "All" },
  { id: "Suites", label: "Suites" },
  { id: "Community", label: "Community" },
];

export default function TemplatesSidebarTab({
  templates,
  currentTemplateName,
  onSelectTemplate,
}) {
  const [group, setGroup] = useState("All");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const visibleCategories = useMemo(() => {
    if (group === "All") return REACT_EMAIL_CATEGORIES;
    return [
      REACT_EMAIL_CATEGORIES[0],
      ...REACT_EMAIL_CATEGORIES.filter((c) => c.group === group),
    ];
  }, [group]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allowedInGroup = new Set(
      REACT_EMAIL_CATEGORIES.filter((c) => group === "All" || c.group === group).map(
        (c) => c.id
      )
    );

    return templates.filter((tpl) => {
      const cat = tpl.category || tpl.type || "";
      if (group !== "All" && !allowedInGroup.has(cat)) return false;
      if (category !== "all" && cat !== category) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        (tpl.previewText || "").toLowerCase().includes(q)
      );
    });
  }, [templates, group, category, query]);

  const handleGroupChange = (nextGroup) => {
    setGroup(nextGroup);
    setCategory("all");
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-neutral-content" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 60+ templates..."
          className="h-8 w-full rounded-lg border border-border bg-neutral-background pl-8 pr-7 text-xs text-foreground placeholder:text-neutral-content focus:border-primary focus:bg-card focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-2 text-neutral-content hover:text-foreground cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Group Segmented Control */}
      <div className="grid grid-cols-3 rounded-lg border border-border bg-neutral-background p-0.5">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => handleGroupChange(g.id)}
            className={cn(
              "rounded-md py-1 text-[11px] font-medium transition-colors cursor-pointer",
              group === g.id
                ? "bg-card text-foreground shadow-2xs"
                : "text-neutral-content hover:text-foreground"
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1">
        {visibleCategories.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={cn(
                "rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-neutral-content hover:border-primary/50 hover:text-foreground"
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Count Header */}
      <div className="flex items-center justify-between text-[11px] text-neutral-content">
        <span>
          {filteredTemplates.length}{" "}
          {filteredTemplates.length === 1 ? "template" : "templates"}
        </span>
        {category !== "all" && (
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="text-[10px] font-medium text-primary hover:underline cursor-pointer"
          >
            Show all
          </button>
        )}
      </div>

      {/* Template Cards */}
      <div className="space-y-2">
        {filteredTemplates.map((tpl) => {
          const isCurrent = currentTemplateName === tpl.name;
          const accent = tpl.theme?.primaryColor || "#0563E6";
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                onSelectTemplate(tpl);
                toast.success(`Loaded "${tpl.name}" template`);
              }}
              className={cn(
                "group relative w-full overflow-hidden rounded-xl border p-3 pl-3.5 text-left transition-all cursor-pointer",
                isCurrent
                  ? "border-primary bg-primary-light/30 shadow-2xs"
                  : "border-border bg-card hover:border-primary/50 hover:bg-neutral-background/40"
              )}
            >
              {/* Left Accent Strip */}
              <span
                className="absolute inset-y-0 left-0 w-1"
                style={{ backgroundColor: accent }}
              />

              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-xs font-semibold text-foreground">
                  {tpl.name}
                </p>
                {isCurrent ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                    <Check className="size-2.5" />
                    Active
                  </span>
                ) : (
                  <span className="shrink-0 rounded-md bg-neutral-background px-1.5 py-0.5 text-[10px] font-medium text-neutral-content">
                    {tpl.category || tpl.type}
                  </span>
                )}
              </div>

              <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-neutral-content">
                {tpl.previewText}
              </p>

              <div className="mt-2 flex items-center justify-between text-[10px] text-neutral-content">
                <span className="inline-flex items-center gap-1 font-medium text-primary">
                  <Layers className="size-3" />
                  {tpl.sections.length} sections
                </span>
                <span>{tpl.type}</span>
              </div>
            </button>
          );
        })}

        {filteredTemplates.length === 0 && (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <p className="text-xs font-medium text-foreground">
              No templates found
            </p>
            <p className="mt-1 text-[11px] text-neutral-content">
              Try clearing your search or switching categories.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
