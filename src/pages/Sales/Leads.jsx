import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { toast } from 'sonner'
import {
  Download,
  Pencil,
  Plus,
  SquareCheckBig,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { ShadcnTable, ST_OverflowText } from '@/components/ui/shadcn-table'
import LeadFormDrawer from './components/LeadFormDrawer'
import { loadLeads, makeLeadId, saveLeads } from './leadStorage'

const STATUS_STYLES = {
  New: 'border-primary-stroke bg-primary-light text-primary-brand',
  Contacted: 'border-warning-header/20 bg-warning-bg text-warning-header',
  Qualified: 'border-success-header/20 bg-success-bg text-success-header',
  Lost: 'border-neutral-stroke bg-neutral-background text-neutral-content',
}

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

export default function Leads() {
  const [leads, setLeads] = useState(loadLeads)
  const [globalFilter, setGlobalFilter] = useState('')
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [rowSelection, setRowSelection] = useState({})

  const [editingLead, setEditingLead] = useState(null)
  const [deleteIds, setDeleteIds] = useState(null)

  useEffect(() => {
    saveLeads(leads)
  }, [leads])

  const filteredLeads = useMemo(() => {
    const query = (globalFilter ?? '').trim().toLowerCase()
    if (!query) return leads
    return leads.filter((lead) =>
      [lead.name, lead.company, lead.email, lead.phone, lead.owner, lead.source]
        .some((field) => String(field ?? '').toLowerCase().includes(query)),
    )
  }, [leads, globalFilter])

  const selectedIds = useMemo(() => Object.keys(rowSelection ?? {}), [rowSelection])

  const handleSaveLead = (payload) => {
    if (payload.id) {
      setLeads((prev) =>
        prev.map((item) => (item.id === payload.id ? { ...item, ...payload } : item)),
      )
      return
    }
    const created = {
      ...payload,
      id: makeLeadId(),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setLeads((prev) => [created, ...prev])
  }

  const confirmDelete = () => {
    if (!deleteIds?.length) return
    const idSet = new Set(deleteIds)
    setLeads((prev) => prev.filter((item) => !idSet.has(item.id)))
    setRowSelection({})
    toast.success(`${deleteIds.length} lead(s) deleted`)
    setDeleteIds(null)
  }

  const handleExport = () => {
    const selectedSet = new Set(selectedIds)
    const list = selectedIds.length
      ? filteredLeads.filter((item) => selectedSet.has(item.id))
      : filteredLeads

    if (!list.length) {
      toast.info('Nothing to export')
      return
    }

    const sheet = XLSX.utils.json_to_sheet(
      list.map((lead) => ({
        Name: lead.name,
        Company: lead.company,
        Email: lead.email,
        Phone: lead.phone,
        Status: lead.status,
        Value: lead.value,
        Owner: lead.owner,
        Source: lead.source,
        Created: lead.createdAt,
      })),
    )
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, 'Leads')
    XLSX.writeFile(book, `leads-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  const selectAllFiltered = () => {
    setRowSelection(
      Object.fromEntries(filteredLeads.map((item) => [item.id, true])),
    )
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Lead',
        size: 180,
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue()}</ST_OverflowText>,
      },
      {
        accessorKey: 'company',
        header: 'Company',
        size: 170,
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue() || '—'}</ST_OverflowText>,
      },
      {
        accessorKey: 'email',
        header: 'Email',
        size: 220,
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue()}</ST_OverflowText>,
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        size: 150,
        Cell: ({ cell }) => cell.getValue() || '—',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 120,
        Cell: ({ cell }) => {
          const val = cell.getValue()
          return (
            <Badge variant="outline" className={STATUS_STYLES[val] ?? ''}>
              {val}
            </Badge>
          )
        },
      },
      {
        accessorKey: 'value',
        header: 'Value',
        size: 120,
        Cell: ({ cell }) => (
          <span className="tabular-nums">{formatCurrency(cell.getValue())}</span>
        ),
      },
      {
        accessorKey: 'owner',
        header: 'Owner',
        size: 140,
      },
      {
        accessorKey: 'source',
        header: 'Source',
        size: 130,
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        size: 130,
        Cell: ({ cell }) => formatDate(cell.getValue()),
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col gap-4 px-4">
      <ShadcnTable
        columns={columns}
        data={filteredLeads}
        topToolbarTitle="Leads"
        getRowId={(row) => row.id}
        state={{ pagination, globalFilter, rowSelection }}
        onPaginationChange={setPagination}
        onGlobalFilterChange={(val) => {
          setGlobalFilter(val)
          setPagination((prev) => ({ ...prev, pageIndex: 0 }))
        }}
        onRowSelectionChange={setRowSelection}
        enableRowNumbers
        enableGlobalFilter
        enableColumnFilters={false}
        enableFilters
        enableSorting
        enableRowSelection
        enableRowPinning={false}
        enableGrouping={false}
        enableExpanding={false}
        enableEditing={false}
        enableColumnDragging={false}
        enableRowDragging={false}
        enableColumnResizing={false}
        enableDensityToggle
        enableFullScreenToggle
        enableHiding={false}
        enableRowActions
        positionActionsColumn="last"
        renderToolbarAlertBannerContent={({ groupedAlert, selectedAlert }) => (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
            <div className="flex flex-wrap items-center gap-3">
              {selectedAlert}
              {groupedAlert}
            </div>
            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedIds.length < filteredLeads.length && (
                  <Button size="sm" variant="outline" onClick={selectAllFiltered}>
                    <SquareCheckBig className="mr-1.5 size-4" />
                    Select all ({filteredLeads.length})
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteIds(selectedIds)}
                >
                  <Trash2 className="mr-1.5 size-4" />
                  Delete selected ({selectedIds.length})
                </Button>
              </div>
            )}
          </div>
        )}
        renderRowActions={({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Edit lead"
              onClick={() => setEditingLead(row.original)}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Delete lead"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setDeleteIds([row.original.id])}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        )}
        renderTopToolbarCustomActions={() => (
          <div className="flex flex-wrap items-center gap-2">
          
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-1.5 size-4" />
              Export
            </Button>
              <Button onClick={() => setEditingLead({})}>
              <Plus className="mr-1.5 size-4" />
              Add Lead
            </Button>
          </div>
        )}
      />

      <LeadFormDrawer
        key={editingLead?.id ?? 'new'}
        open={editingLead !== null}
        onClose={() => setEditingLead(null)}
        editing={editingLead && Object.keys(editingLead).length ? editingLead : null}
        onSave={handleSaveLead}
      />

      <AlertDialog
        open={Boolean(deleteIds?.length)}
        onOpenChange={(open) => !open && setDeleteIds(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleteIds?.length === 1 ? 'lead' : 'leads'}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This removes {deleteIds?.length ?? 0} selected lead(s) from your list.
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
    </div>
  )
}
