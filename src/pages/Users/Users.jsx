import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/AuthContext'
import AccessDenied from '@/components/shared/AccessDenied'
import { TableErrorState, TablePageHeader } from '@/components/shared/TablePageChrome'
import { ShadcnTable, ST_OverflowText } from '@/components/ui/shadcn-table'
import { useGetUsers } from '@/services/userService'
import { Button } from '@/components/ui/button'

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'

const roleName = (role) => (typeof role === 'object' ? role?.name : null) ?? '—'

export default function UsersPage() {
  const { hasPermission } = useAuth()
  const canRead = hasPermission('user', 'read')

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)

  const { data, isLoading, isFetching, isError, error, refetch } = useGetUsers(
    { page, limit },
    { enabled: canRead },
  )

  const rows = data?.rows ?? []
  const total = data?.total ?? 0
  const pagination = { pageIndex: page - 1, pageSize: limit }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'username',
        header: 'Name',
        size: 200,
        // A long name must not stretch the row; ST_OverflowText clips and titles it.
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue()}</ST_OverflowText>,
      },
      {
        accessorKey: 'email',
        header: 'Email',
        size: 240,
        Cell: ({ cell }) => <ST_OverflowText>{cell.getValue()}</ST_OverflowText>,
      },
      {
        accessorKey: 'provider',
        header: 'Provider',
        size: 110,
        Cell: ({ cell }) => <span className="capitalize">{cell.getValue() || '—'}</span>,
      },
      {
        accessorKey: 'role',
        header: 'Role',
        size: 140,
        Cell: ({ cell }) => roleName(cell.getValue()),
      },
      {
        accessorKey: 'blocked',
        header: 'Status',
        size: 120,
        Cell: ({ cell }) =>
          cell.getValue() ? (
            <Badge variant="destructive">Blocked</Badge>
          ) : (
            <Badge variant="success">Active</Badge>
          ),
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

  if (!canRead) return <AccessDenied />

  return (
    <div className="flex flex-col gap-4 px-4 pb-4">
      {isError ? (
        <TableErrorState error={error} onRetry={refetch} retrying={isFetching} />
      ) : (
        <ShadcnTable
          columns={columns}
          data={rows}
          topToolbarTitle="Users"
          // The server pages, so the table must not page what it was given.
          manualPagination
          rowCount={total}
          state={{ pagination, isLoading }}
          onPaginationChange={(updater) => {
            const next = typeof updater === 'function' ? updater(pagination) : updater
            setPage(next.pageIndex + 1)
            setLimit(next.pageSize)
          }}
            
          // This endpoint takes page/limit only: no server-side filter or sort.
          // static mode continues the count across pages: page 2 starts at 21.
          enableRowNumbers
          enableGlobalFilter={false}
          enableColumnFilters={false}
          enableFilters={false}
          enableSorting={false}
          enableRowSelection={false}
          enableRowPinning={false}
          enableGrouping={false}
          enableExpanding={false}
          enableEditing={false}
          enableColumnDragging={false}
          enableRowDragging={false}
          enableColumnResizing={true}
          enableDensityToggle={true}
          enableFullScreenToggle={true}
          enableHiding={false}
          isFetching={isFetching}
          renderTopToolbarCustomActions={() => (
            <div className="flex items-center gap-2">
              <Button  onClick={() => {}}>Add</Button>
              <Button variant="outline" onClick={() => {}}>
                Export
              </Button>
            </div>
          )}
        />
      )}
    </div>
  )
}
