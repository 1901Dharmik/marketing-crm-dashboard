import { Search, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'

export function TablePageHeader({ title, description, actions, badge }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-h1 text-neutral-text">{title}</h1>
          {badge}
        </div>
        {description && <p className="max-w-3xl text-paragraph text-neutral-sub-content">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function TableEmptyState({ title = 'No records yet', description, actions }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center gap-1 px-4 py-6 text-center">
      <p className="text-sm font-medium text-neutral-text">{title}</p>
      {description && <p className="max-w-md text-sm text-neutral-sub-content">{description}</p>}
      {actions && <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  )
}

/** Search box; caller owns the query state. */
export function TableSearch({ value, onChange, placeholder = 'Search…', label = 'Search records' }) {
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-neutral-content" aria-hidden="true" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-9 w-64 pl-8 pr-9"
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Clear search"
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={() => onChange('')}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  )
}

/** Rows for when the caller has no data. */
export function TableLoadingRow({ colSpan, label = 'Loading…' }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-10 text-center text-neutral-sub-content">{label}</TableCell>
    </TableRow>
  )
}

export function TableEmptyRow({ colSpan, title, description, actions }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="p-0">
        <TableEmptyState title={title} description={description} actions={actions} />
      </TableCell>
    </TableRow>
  )
}

/**
 * Previous / Next with a result range. Page-scoped: page is clamped to the
 * known total, so it cannot run past the end.
 */
export function TablePager({ page, pageSize, total, onPageChange, busy = false }) {
  const last = Math.max(1, Math.ceil(total / pageSize))
  const shownPage = Math.min(page, last)
  const start = total ? (shownPage - 1) * pageSize + 1 : 0
  const end = Math.min(shownPage * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-sm text-neutral-sub-content">
      <span className="tabular-nums">
        {start > 0 ? `${start}–${end} of ${total}` : `0 of ${total}`}
      </span>
      <div className="flex gap-1">
        <Button variant="outline" size="sm" disabled={busy || shownPage <= 1} onClick={() => onPageChange(shownPage - 1)}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={busy || shownPage >= last} onClick={() => onPageChange(shownPage + 1)}>
          Next
        </Button>
      </div>
    </div>
  )
}

export function TableErrorState({ title = 'Could not load records', error, onRetry, retrying = false }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
        <span>{error?.response?.data?.message || error?.message || 'Check your connection and try again.'}</span>
        {onRetry && (
          <Button variant="link" size="sm" onClick={onRetry} disabled={retrying}>
            {retrying ? 'Retrying…' : 'Try again'}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}
