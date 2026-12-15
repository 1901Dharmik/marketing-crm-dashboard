import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Copy,
  LayoutTemplate,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

/* Email accent — must live on a wrapper element (see <div className={EMAIL_ACCENT}>). */
const EMAIL_ACCENT = `[--email:#7C3AED] [--email-soft:#F3EEFF] [--email-hover:#6425D0]`;




const mockTemplates = [
  {
    id: "1",
    name: "Welcome Email",
    category: "Lifecycle",
    updatedAt: "2026-12-10T10:00:00Z",
    favorite: true,
    custom: false,
  },
  {
    id: "2",
    name: "Product Launch",
    category: "Promotional",
    updatedAt: "2026-12-08T15:30:00Z",
    favorite: false,
    custom: true,
  },
  {
    id: "3",
    name: "Order Confirmation",
    category: "Transactional",
    updatedAt: "2026-12-05T09:15:00Z",
    favorite: false,
    custom: false,
  },
  {
    id: "4",
    name: "Weekly Newsletter",
    category: "Newsletter",
    updatedAt: "2026-12-12T14:20:00Z",
    favorite: true,
    custom: false,
  },
  {
    id: "5",
    name: "Abandoned Cart",
    category: "Lifecycle",
    updatedAt: "2026-12-01T11:45:00Z",
    favorite: false,
    custom: true,
  },
  {
    id: "6",
    name: "Holiday Sale",
    category: "Promotional",
    updatedAt: "2026-12-11T16:00:00Z",
    favorite: false,
    custom: false,
  },
];

export default function TemplatesList() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState(mockTemplates);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [type, setType] = useState("all");
  const [deleteItem, setDeleteItem] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates
      .filter(
        (item) =>
          !q ||
          `${item.name} ${item.category}`.toLowerCase().includes(q),
      )
      .filter((item) => category === "all" || item.category === category)
      .filter(
        (item) =>
          type === "all" ||
          (type === "custom" ? item.custom : !item.custom),
      )
      .filter((item) => !favoritesOnly || item.favorite)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  }, [templates, query, category, type, favoritesOnly]);

  const toggleFavorite = (item) => {
    const favorite = !item.favorite;
    setTemplates((prev) =>
      prev.map((t) => (t.id === item.id ? { ...t, favorite } : t)),
    );
    toast.success(favorite ? "Added to favourites" : "Removed from favourites");
  };

  const duplicate = (item) => {
    const copy = {
      ...item,
      id: crypto.randomUUID(),
      name: `${item.name} (Copy)`,
      updatedAt: new Date().toISOString(),
      custom: true,
    };
    setTemplates((prev) => [...prev, copy]);
    toast.success(`${copy.name} created`);
  };

  const deleteTemplate = (id) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    toast.success("Template deleted");
  };

  return (
    <div className={`h-full overflow-y-auto bg-background ${EMAIL_ACCENT}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-stroke bg-white">
        <h1 className="text-[20px] font-semibold text-black leading-[28px]">Email Templates</h1>
        <div className="">
           <Button
              variant="default"
              size="sm"
              className="h-9 gap-1.5 px-4"
              onClick={() => navigate("/marketing/templates/email/create")}
            >
              <Plus className="h-4 w-4" /> Create Template
            </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-5 flex flex-row gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search templates"
              placeholder="Search templates..."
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
                {["all", "My template", "Promotional", "Transactional", "Newsletter", "Lifecycle"].map(
                  (value) => (
                    <SelectItem key={value} value={value}>
                      {value === "all" ? "All categories" : value}
                    </SelectItem>
                  ),
                )}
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
            <span className="whitespace-nowrap text-xs text-muted-foreground">
              {visible.length} of {templates.length}
            </span>
          
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <Card
            key={item.id}
            className="group flex flex-col gap-0 overflow-hidden py-0 transition hover:border-primary/40 hover:shadow-md"
          >
            <div className="relative flex h-52 items-center justify-center overflow-hidden border-b border-border bg-muted/40">
              <LayoutTemplate className="h-10 w-10 text-muted-foreground/40 transition group-hover:scale-105" />
              <Badge
                variant={item.custom ? "default" : "secondary"}
                className="absolute left-3 top-3"
              >
                {item.custom ? "Custom" : "Predefined"}
              </Badge>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`${item.favorite ? "Remove" : "Add"} ${item.name} ${item.favorite ? "from" : "to"} favourites`}
                aria-pressed={item.favorite}
                className={cn(
                  "absolute right-2 top-2 h-7 w-7 rounded-full",
                  item.favorite
                    ? "text-primary"
                    : "text-muted-foreground opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100",
                )}
                onClick={() => toggleFavorite(item)}
              >
                <Star className={cn("h-4 w-4", item.favorite && "fill-current")} />
              </Button>
            </div>

            <CardContent className="flex flex-1 flex-row items-center justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold" title={item.name}>
                  {item.name}
                </div>
                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                  {item.category} • Updated {item.updatedAt.slice(0, 10)}
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`More actions for ${item.name}`}
                    className="h-7 w-7 shrink-0 text-muted-foreground"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => duplicate(item)}>
                    <Copy className="h-4 w-4" /> Duplicate template
                  </DropdownMenuItem>
                  {item.custom ? (
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onSelect={() => setDeleteItem(item)}
                    >
                      <Trash2 className="h-4 w-4" /> Delete template
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </CardContent>
          </Card>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
          <LayoutTemplate className="h-8 w-8 text-muted-foreground" />
          <div className="text-sm font-semibold">No templates found</div>
          <p className="text-xs text-muted-foreground">Try a different search or clear the filters.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setType("all");
              setFavoritesOnly(false);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : null}

        <AlertDialog
          open={deleteItem !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteItem(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteItem?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This template will be removed for good. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteItem) deleteTemplate(deleteItem.id);
                setDeleteItem(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
