import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import {
  Copy,
  LayoutTemplate,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react"
import { Container, Section, Row, Column } from "@react-email/components"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"
import { useEmailBuilderStore } from "../builder/useEmailBuilderStore"
import { ReactEmailElement } from "../builder/ReactEmailRenderer"

function TemplateThumbnail({ template }) {
  const theme = template.theme || {}
  const layout = template.layout || {}
  const width = layout.width || 600

  return (
    <div
      className="pointer-events-none h-full w-full overflow-hidden select-none"
      style={{ backgroundColor: theme.backdropColor || "#F3F4F6" }}
    >
      <div
        className="mx-auto origin-top"
        style={{
          width: `${width}px`,
          transform: "scale(0.46)",
          transformOrigin: "top left",
          marginLeft: "calc(50% - 138px)",
          marginTop: "10px",
        }}
      >
        <Container
          style={{
            maxWidth: `${width}px`,
            width: "100%",
            backgroundColor: theme.canvasColor || "#FFFFFF",
            borderRadius: `${theme.borderRadius ?? 8}px`,
            overflow: "hidden",
            fontFamily:
              theme.fontFamily ||
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            boxShadow: "0 1px 4px rgba(15,23,42,0.08)",
          }}
        >
          {(template.sections || []).slice(0, 3).map((section) => (
            <Section
              key={section.id}
              style={{
                backgroundColor: section.backgroundColor || "transparent",
                borderCollapse: "separate",
                padding: `${section.paddingTop ?? 20}px ${section.paddingX ?? 24}px ${section.paddingBottom ?? 20}px`,
              }}
            >
              <Row>
                {(section.columns || []).map((col) => (
                  <Column
                    key={col.id}
                    style={{
                      width: `${col.widthPct ?? 100}%`,
                      verticalAlign: col.verticalAlign || "top",
                      paddingLeft: `${col.paddingX ?? 0}px`,
                      paddingRight: `${col.paddingX ?? 0}px`,
                    }}
                  >
                    {(col.elements || []).map((el) => (
                      <ReactEmailElement
                        key={el.id}
                        element={el}
                        theme={theme}
                        isPreview={false}
                      />
                    ))}
                  </Column>
                ))}
              </Row>
            </Section>
          ))}
        </Container>
      </div>
    </div>
  )
}

export default function TemplatesList() {
  const navigate = useNavigate()
  const templates = useEmailBuilderStore((s) => s.templates)
  const toggleTemplateFavorite = useEmailBuilderStore((s) => s.toggleTemplateFavorite)
  const duplicateSavedTemplate = useEmailBuilderStore((s) => s.duplicateSavedTemplate)
  const deleteSavedTemplate = useEmailBuilderStore((s) => s.deleteSavedTemplate)

  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [type, setType] = useState("all")
  const [deleteItem, setDeleteItem] = useState(null)

  const categories = useMemo(() => {
    const set = new Set(["Marketing", "Transactional", "Newsletter", "Lifecycle"])
    templates.forEach((t) => {
      if (t.category) set.add(t.category)
    })
    return ["all", ...Array.from(set)]
  }, [templates])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return templates
      .filter(
        (item) =>
          !q ||
          `${item.name} ${item.category} ${item.subject || ""}`
            .toLowerCase()
            .includes(q)
      )
      .filter((item) => category === "all" || item.category === category)
      .filter((item) => {
        const isCustom = item.templateType === "Custom"
        return type === "all" || (type === "custom" ? isCustom : !isCustom)
      })
      .filter((item) => !favoritesOnly || item.favorite)
      .sort((a, b) => Date.parse(b.updatedAt || 0) - Date.parse(a.updatedAt || 0))
  }, [templates, query, category, type, favoritesOnly])

  const handleToggleFavorite = (e, item) => {
    e.stopPropagation()
    toggleTemplateFavorite(item.id)
    toast.success(
      !item.favorite ? "Added to favourites" : "Removed from favourites"
    )
  }

  const handleDuplicate = (item) => {
    const copy = duplicateSavedTemplate(item.id)
    if (copy) toast.success(`${copy.name} created`)
  }

  const handleDelete = (id) => {
    deleteSavedTemplate(id)
    toast.success("Template deleted")
  }

  return (
    <div className="h-full overflow-y-auto bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-white px-5 py-3">
        <div>
          <h1 className="text-[20px] font-semibold leading-[28px] text-foreground">
            Email Templates
          </h1>
          <p className="text-xs text-muted-foreground">
            Built with React Email components — click any template to customize in the visual builder.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            className="h-9 gap-1.5 bg-[#0F62FE] px-4 text-white hover:bg-[#0043CE]"
            onClick={() => navigate("/marketing/templates/email/create")}
          >
            <Plus className="h-4 w-4" /> Create Template
          </Button>
        </div>
      </div>

      <div className="p-5">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search templates"
              placeholder="Search React Email templates..."
              className="h-9 pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Template category" className="h-9 w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((value) => (
                  <SelectItem key={value} value={value}>
                    {value === "all" ? "All categories" : value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger aria-label="Template type" className="h-9 w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
                <SelectItem value="predefined">Predefined</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              variant={favoritesOnly ? "default" : "outline"}
              onClick={() => setFavoritesOnly((v) => !v)}
              className="h-9 gap-1.5"
            >
              <Star className={cn("h-3.5 w-3.5", favoritesOnly && "fill-current")} />
              Favourites
            </Button>
            <span className="whitespace-nowrap text-xs text-muted-foreground">
              {visible.length} of {templates.length}
            </span>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => {
            const isCustom = item.templateType === "Custom"
            return (
              <Card
                key={item.id}
                onClick={() => navigate(`/marketing/templates/email/${item.id}/edit`)}
                className="group flex cursor-pointer flex-col gap-0 overflow-hidden py-0 transition hover:border-[#0F62FE]/50 hover:shadow-md"
              >
                <div className="relative h-56 overflow-hidden border-b border-border bg-[#F3F4F6]">
                  <TemplateThumbnail template={item} />

                  <div className="absolute inset-0 bg-slate-900/0 transition group-hover:bg-slate-900/10" />

                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label={`${item.favorite ? "Remove" : "Add"} ${item.name} ${item.favorite ? "from" : "to"} favourites`}
                    aria-pressed={!!item.favorite}
                    className={cn(
                      "absolute right-2.5 top-2.5 h-7 w-7 rounded-full bg-white/90 shadow-xs hover:bg-white",
                      item.favorite
                        ? "text-amber-500"
                        : "text-muted-foreground opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                    )}
                    onClick={(e) => handleToggleFavorite(e, item)}
                  >
                    <Star className={cn("h-3.5 w-3.5", item.favorite && "fill-current")} />
                  </Button>

                  <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0F62FE] px-3 py-1.5 text-xs font-medium text-white shadow">
                      <Pencil className="h-3.5 w-3.5" /> Open in Builder
                    </span>
                  </div>
                </div>

                <CardContent className="flex flex-1 flex-row items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="truncate text-sm font-semibold text-foreground" title={item.name}>
                        {item.name}
                      </div>
                      <Badge
                        variant={isCustom ? "default" : "secondary"}
                        className="shrink-0 px-1.5 py-0 text-[10px] font-medium"
                      >
                        {item.templateType || "Predefined"}
                      </Badge>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                      {item.category || "Marketing"} • Updated{" "}
                      {(item.updatedAt || "").slice(0, 10) || "Today"}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`More actions for ${item.name}`}
                        className="h-7 w-7 shrink-0 text-muted-foreground"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem
                        onSelect={() =>
                          navigate(`/marketing/templates/email/${item.id}/edit`)
                        }
                      >
                        <Pencil className="mr-2 h-4 w-4" /> Edit in Builder
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleDuplicate(item)}>
                        <Copy className="mr-2 h-4 w-4" /> Duplicate template
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onSelect={() => setDeleteItem(item)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete template
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
            <LayoutTemplate className="h-8 w-8 text-muted-foreground" />
            <div className="text-sm font-semibold">No templates found</div>
            <p className="text-xs text-muted-foreground">
              Try a different search or clear the filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                setQuery("")
                setCategory("all")
                setType("all")
                setFavoritesOnly(false)
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : null}

        <AlertDialog
          open={deleteItem !== null}
          onOpenChange={(open) => {
            if (!open) setDeleteItem(null)
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete &ldquo;{deleteItem?.name}&rdquo;?</AlertDialogTitle>
              <AlertDialogDescription>
                This template will be removed from your saved library. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deleteItem) handleDelete(deleteItem.id)
                  setDeleteItem(null)
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
