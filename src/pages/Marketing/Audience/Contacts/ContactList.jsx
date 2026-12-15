import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import * as XLSX from 'xlsx'
import {
  CheckSquare,
  Download,
  LoaderCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AccessDenied from '@/components/shared/AccessDenied'
import { TableErrorState } from '@/components/shared/TablePageChrome'
import { ShadcnTable, ST_OverflowText } from '@/components/ui/shadcn-table'
import { Button } from '@/components/ui/button'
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
import {
  fetchAllContacts,
  useBulkDeleteContacts,
  useDeleteContact,
  useGetContacts,
} from '@/services/contactService'
import AddManuallyContact from './components/AddManuallyContact'
import ContactImportUploadStep from './components/ContactImportUploadStep'

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'

export default function ContactList() {
  const { hasPermission } = useAuth()
  const canRead = hasPermission('contact', 'read')
  const canCreate = hasPermission('contact', 'create')
  const canUpdate = hasPermission('contact', 'update')
  const canDelete = hasPermission('contact', 'delete')

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [globalFilter, setGlobalFilter] = useState('')
  const [search, setSearch] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [editContact, setEditContact] = useState(null)
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false)
  const [deleteIds, setDeleteIds] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [selectingAll, setSelectingAll] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch((globalFilter ?? '').trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [globalFilter])

  const { data, isLoading, isFetching, isError, error, refetch } = useGetContacts(
    { page, limit, ...(search ? { search } : {}) },
    { enabled: canRead },
  )

  const deleteSingle = useDeleteContact()
  const deleteBulk = useBulkDeleteContacts()
  const isDeleting = deleteSingle.isPending || deleteBulk.isPending

  const rows = data?.contacts ?? []
  const total = Number(data?.pagination?.total ?? 0)
  const pagination = { pageIndex: page - 1, pageSize: limit }
  const selectedIds = useMemo(() => Object.keys(rowSelection ?? {}), [rowSelection])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 200,
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue() || '—'}</ST_OverflowText>,
      },
      {
        accessorKey: 'email',
        header: 'Email',
        size: 260,
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue() || '—'}</ST_OverflowText>,
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        size: 160,
        Cell: ({ cell }) => cell.getValue() || '—',
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        size: 140,
        Cell: ({ cell }) => formatDate(cell.getValue()),
      },
    ],
    [],
  )

  const handleExport = async () => {
    setExporting(true)
    try {
      const all = await fetchAllContacts(
        selectedIds.length ? {} : search ? { search } : {},
      )
      const selectedSet = new Set(selectedIds)
      const list = selectedIds.length
        ? all.filter((item) => selectedSet.has(item._id))
        : all

      if (!list.length) {
        toast.info('Nothing to export')
        return
      }

      const sheet = XLSX.utils.json_to_sheet(
        list.map((item) => ({
          Name: item.name,
          Email: item.email,
          Phone: item.phone || '',
          Created: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '',
        })),
      )
      const book = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(book, sheet, 'Contacts')
      XLSX.writeFile(
        book,
        `contacts${selectedIds.length ? '-selected' : ''}-${new Date().toISOString().slice(0, 10)}.xlsx`,
      )
    } catch {
      toast.error('Could not export contacts')
    } finally {
      setExporting(false)
    }
  }

  const selectAllContacts = async () => {
    setSelectingAll(true)
    try {
      const all = await fetchAllContacts(search ? { search } : {})
      setRowSelection(
        Object.fromEntries(all.map((item) => [item._id, true])),
      )
    } catch {
      toast.error('Could not select all contacts')
    } finally {
      setSelectingAll(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteIds?.length) return
    try {
      if (deleteIds.length === 1) {
        await deleteSingle.mutateAsync(deleteIds[0])
        toast.success('Contact deleted successfully')
      } else {
        const res = await deleteBulk.mutateAsync(deleteIds)
        toast.success(res?.message || `${deleteIds.length} contact(s) deleted`)
      }
      setRowSelection({})
      setDeleteIds(null)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete contact(s)')
    }
  }

  if (!canRead) return <AccessDenied />

  return (
    <div className="flex flex-col gap-4 px-4 pb-4">
      {isError ? (
        <TableErrorState error={error} onRetry={refetch} retrying={isFetching} />
      ) : (
        <ShadcnTable
          columns={columns}
          data={rows}
          topToolbarTitle="Contacts"
          getRowId={(row) => row._id}
          manualPagination
          manualFiltering
          rowCount={total}
          state={{ pagination, globalFilter, rowSelection, isLoading }}
          onPaginationChange={(updater) => {
            const next = typeof updater === 'function' ? updater(pagination) : updater
            setPage(next.pageIndex + 1)
            setLimit(next.pageSize)
          }}
          onGlobalFilterChange={setGlobalFilter}
          onRowSelectionChange={setRowSelection}
          enableRowNumbers
          enableGlobalFilter
          enableColumnFilters={false}
          enableFilters
          enableSorting={false}
          enableRowSelection={canDelete}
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
          enableRowActions={canUpdate || canDelete}
          positionActionsColumn="last"
          isFetching={isFetching}
          stToolbarAlertBannerProps={{ className: 'hidden' }}
          renderRowActions={({ row }) => (
            <div className="flex items-center justify-end gap-1">
              {canUpdate && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Edit contact"
                  onClick={() => setEditContact(row.original)}
                >
                  <Pencil className="size-4" />
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete contact"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleteIds([row.original._id])}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          )}
          renderTopToolbarCustomActions={() => (
            <div className="flex flex-wrap items-center gap-2">
              {canCreate && (
                <>
                  <Button  onClick={() => setEditContact({})}>
                    <Plus className="mr-1.5 size-4" />
                    Add Contact
                  </Button>
                  <Button
                    
                    variant="outline"
                    onClick={() => setBulkUploadOpen(true)}
                  >
                    <Upload className="mr-1.5 size-4" />
                    Bulk Upload
                  </Button>
                </>
              )}
              <Button
               
                variant="outline"
                onClick={handleExport}
                disabled={exporting}
              >
                {exporting ? (
                  <LoaderCircle className="mr-1.5 size-4 animate-spin" />
                ) : (
                  <Download className="mr-1.5 size-4" />
                )}
                Export
              </Button>
            </div>
          )}
        />
      )}

      <AddManuallyContact
        key={editContact?._id ?? 'new'}
        addManually={editContact !== null}
        setAddManually={(open) => {
          if (!open) setEditContact(null)
        }}
        editing={editContact && Object.keys(editContact).length > 0 ? editContact : null}
        onClose={() => setEditContact(null)}
      />

      <ContactImportUploadStep
        fileUpload={bulkUploadOpen}
        setFileUpload={setBulkUploadOpen}
      />

      {selectedIds.length > 0 && (
        <div
          role="region"
          aria-label="Selection actions"
          className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border bg-background/95 px-3.5 py-2 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/85"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CheckSquare className="size-4 text-muted-foreground" />
            <span className="whitespace-nowrap">
              {selectedIds.length} {selectedIds.length === 1 ? 'row' : 'rows'} selected
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="secondary"
                className="size-7 rounded-md"
                aria-label="Bulk actions"
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="w-40">
              {canUpdate && selectedIds.length === 1 && (
                <DropdownMenuItem
                  onClick={() => {
                    const target = rows.find((item) => item._id === selectedIds[0])
                    if (target) setEditContact(target)
                  }}
                >
                  Edit
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleExport} disabled={exporting}>
                Export
              </DropdownMenuItem>
              {canDelete && (
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeleteIds(selectedIds)}
                >
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="h-5 w-px bg-border" />

          {selectedIds.length < total && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-sm font-medium"
              onClick={selectAllContacts}
              disabled={selectingAll}
            >
              {selectingAll ? (
                <LoaderCircle className="mr-1.5 size-3.5 animate-spin" />
              ) : null}
              Select all
            </Button>
          )}

          <Button
            size="icon"
            variant="ghost"
            className="size-7"
            aria-label="Clear selection"
            onClick={() => setRowSelection({})}
          >
            <X className="size-4" />
          </Button>
        </div>
      )}

      <AlertDialog
        open={Boolean(deleteIds?.length)}
        onOpenChange={(open) => !open && setDeleteIds(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleteIds?.length === 1 ? 'contact' : 'contacts'}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes {deleteIds?.length ?? 0} selected contact(s).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault()
                confirmDelete()
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <LoaderCircle className="mr-2 size-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
