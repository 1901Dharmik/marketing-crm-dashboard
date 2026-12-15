import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Copy,
  LayoutTemplate,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { TablePageHeader } from '@/components/shared/TablePageChrome'
import { starterDoc } from './lib/email-builder'
import { templates } from './lib/mock-data'
import {
  deleteTemplate,
  duplicateTemplate,
  newTemplateId,
  saveTemplate,
  useSavedTemplates,
} from './lib/templates-store'
import { cn } from '@/lib/utils'
import './email-builder.css'

function DesignThumbnail({ template }) {
  return (
    <div className="relative h-40 overflow-hidden bg-muted">
      <iframe
        title={`${template.template_name} preview`}
        sandbox=""
        tabIndex={-1}
        className="pointer-events-none h-[420px] w-[640px] origin-top-left border-0 bg-white"
        style={{ transform: 'scale(0.45)' }}
        srcDoc={template.template}
      />
    </div>
  )
}

function StarterThumbnail({ template }) {
  return (
    <div className={cn('relative flex h-40 items-end bg-gradient-to-br p-4 text-white', template.color)}>
      <div className="w-full rounded-md bg-white/95 p-3 text-slate-900 shadow-sm">
        <div className="mb-1.5 h-2 w-16 rounded-full bg-primary/80" />
        <div className="mb-1 h-2.5 w-3/4 rounded bg-slate-800" />
        <div className="h-2 w-1/2 rounded bg-slate-300" />
      </div>
    </div>
  )
}

export default function EmailTemplates() {
  const navigate = useNavigate()
  const saved = useSavedTemplates()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filteredSaved = useMemo(() => {
    const q = search.trim().toLowerCase()
    return saved
      .filter((t) => {
        if (!q) return true
        return (
          t.template_name.toLowerCase().includes(q) ||
          (t.subject || '').toLowerCase().includes(q)
        )
      })
  }, [saved, search])

  const filteredStarters = useMemo(() => {
    const q = search.trim().toLowerCase()
    return templates.filter((t) => {
      if (category !== 'all' && t.category !== category) return false
      if (!q) return true
      return t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    })
  }, [search, category])

  const handleDuplicate = (template) => {
    const copy = duplicateTemplate(template)
    if (copy) toast.success(`Duplicated "${template.template_name}"`)
    else toast.error('Could not duplicate template')
  }

  const handleUseStarter = (starter) => {
    const id = newTemplateId()
    const doc = starterDoc(starter.id)
    saveTemplate({
      template_id: id,
      template_name: starter.name,
      type: 'marketing',
      template_type: 'predefined',
      subject: starter.name,
      preheader: '',
      design: doc,
    })
    navigate(`/marketing/templates/email/${id}/edit`)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    deleteTemplate(deleteTarget.id)
    toast.success(`Deleted "${deleteTarget.template_name}"`)
    setDeleteTarget(null)
  }

  return (
    <main className="space-y-6 p-4">
      <TablePageHeader
        title="Email Templates"
        description="Build reusable drag-and-drop email templates with rich text, merge tags, and responsive previews."
        actions={
          <Button asChild size="sm">
            <Link to="/marketing/templates/email/new/edit">
              <Plus className="mr-1.5 size-4" />
              New Template
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="Promotional">Promotional</SelectItem>
            <SelectItem value="Newsletter">Newsletter</SelectItem>
            <SelectItem value="Transactional">Transactional</SelectItem>
            <SelectItem value="Lifecycle">Lifecycle</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Saved templates */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold">Your Templates</h3>
          <Badge variant="outline">{filteredSaved.length}</Badge>
        </div>

        {filteredSaved.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <LayoutTemplate className="size-8 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-medium">No saved templates yet</p>
                <p className="text-xs text-muted-foreground">
                  Create a blank template or pick one of the starter layouts below.
                </p>
              </div>
              <Button asChild size="sm">
                <Link to="/marketing/templates/email/new/edit">
                  <Plus className="mr-1.5 size-4" />
                  Create Template
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSaved.map((template) => (
              <Card key={template.template_id} className="overflow-hidden transition-shadow hover:shadow-md">
                <Link to={`/marketing/templates/email/${template.template_id}/edit`} className="block">
                  <DesignThumbnail template={template} />
                </Link>
                <CardContent className="flex items-start justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <Link
                      to={`/marketing/templates/email/${template.template_id}/edit`}
                      className="block truncate text-sm font-semibold hover:underline"
                    >
                      {template.template_name}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {template.subject || 'No subject'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" className="size-7">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/marketing/templates/email/${template.template_id}/edit`}>
                            Edit in builder
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            window.open(
                              `/marketing/templates/email/${template.template_id}/preview`,
                              '_blank',
                              'noopener,noreferrer',
                            )
                          }
                        >
                          Preview in new tab
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(template)}>
                          <Copy className="mr-2 size-3.5" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setDeleteTarget(template)}
                        >
                          <Trash2 className="mr-2 size-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Starter templates */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold">Starter Layouts</h3>
          <Badge variant="outline">{filteredStarters.length}</Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredStarters.map((starter) => (
            <Card
              key={starter.id}
              className="group cursor-pointer overflow-hidden transition-shadow hover:shadow-md"
              onClick={() => handleUseStarter(starter)}
            >
              <StarterThumbnail template={starter} />
              <CardContent className="flex items-center justify-between gap-2 p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{starter.name}</p>
                  <p className="text-xs text-muted-foreground">{starter.category}</p>
                </div>
                <Button size="sm" variant="outline" className="shrink-0">
                  Use
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete template?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes "{deleteTarget?.template_name}" from the mock API.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
