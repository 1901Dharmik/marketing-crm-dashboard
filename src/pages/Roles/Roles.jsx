import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, SlidersHorizontal, Users, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import {
  TableEmptyRow,
  TableErrorState,
  TableLoadingRow,
  TablePageHeader,
  TableSearch,
} from '@/components/shared/TablePageChrome'
import { useGetRoles, useDeleteRole } from '@/services/roleService'
import { RESOURCES } from '@/config/resources'
import RoleFormSheet from './components/RoleFormSheet'
import RolePermissionEditor from './components/RolePermissionEditor'
import RoleUsersEditor from './components/RoleUsersEditor'
import AccessDenied from '@/components/shared/AccessDenied'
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

// createdBy is populated with the creator's username; it may also arrive as a
// bare ObjectId when the account has since been deleted.
const creatorLabel = (createdBy) =>
  (typeof createdBy === 'object' ? createdBy?.username : null) ?? '—'

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'

const HEADERS = ['Role Name', 'Description', 'Users', 'Permissions', 'Created By', 'Created']

export default function RolesPage() {
  const { hasPermission } = useAuth()

  const canRead = hasPermission('role', 'read')
  const { data: response, isLoading, isFetching, isError, error, refetch } = useGetRoles({ enabled: canRead })
  const deleteMutation = useDeleteRole()

  // ── View state: 'list' | 'permissions' | 'users' ──────────────────────────
  const [view, setView] = useState('list')
  const [selectedRole, setSelectedRole] = useState(null)

  // ── Sheet state for create/edit ────────────────────────────────────────────
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [roleToDelete, setRoleToDelete] = useState(null)
  const [search, setSearch] = useState('')

  const roles = useMemo(() => response || [], [response])

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return roles
    return roles.filter((role) =>
      [role.name, role.description, creatorLabel(role.createdBy)]
        .some((field) => String(field ?? '').toLowerCase().includes(query))
    )
  }, [roles, search])

  const canCreate = hasPermission('role', 'create')
  const canUpdate = hasPermission('role', 'update')
  const canDelete = hasPermission('role', 'delete')

  const openCreate = () => {
    setEditingRole(null)
    setIsSheetOpen(true)
  }

  const openEdit = (role) => {
    setEditingRole(role)
    setIsSheetOpen(true)
  }

  const openPermissions = (role) => {
    setSelectedRole(role)
    setView('permissions')
  }

  const openUsers = (role) => {
    setSelectedRole(role)
    setView('users')
  }

  const handleDelete = (role) => {
    if (role.is_system) {
      toast.error('System roles cannot be deleted.')
      return
    }
    setRoleToDelete(role)
  }

  const confirmDelete = () => {
    if (!roleToDelete) return
    deleteMutation.mutate(roleToDelete._id, {
      onSuccess: (res) => {
        toast.success(res?.message || 'Role deleted successfully')
        setRoleToDelete(null)
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || 'Failed to delete role')
        setRoleToDelete(null)
      },
    })
  }

  // ── Table columns ──────────────────────────────────────────────────────────
  const showActions = canUpdate || canDelete

  if (!canRead) {
    return (
      <AccessDenied
        title="Access Denied"
        description="You do not have the required permissions to view roles. If you believe this is an error, please reach out to your system administrator."
      />
    )
  }

  // ── Permission Editor View ─────────────────────────────────────────────────
  if (view === 'permissions' && selectedRole) {
    return (
      <RolePermissionEditor
        role={selectedRole}
        onBack={() => {
          setView('list')
          setSelectedRole(null)
        }}
      />
    )
  }

  // ── Users Editor View ──────────────────────────────────────────────────────
  if (view === 'users' && selectedRole) {
    return (
      <RoleUsersEditor
        role={selectedRole}
        onBack={() => {
          setView('list')
          setSelectedRole(null)
        }}
      />
    )
  }

  // ── List View ──────────────────────────────────────────────────────────────
  return (
    <main className="mx-auto w-full min-w-0 space-y-4 p-4">
      <TablePageHeader
        title="Roles & permissions"
        description="Define workspace access, review assigned users, and keep permissions aligned with team responsibilities."
        actions={canCreate && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Role
          </Button>
        )}
      />

      {isError && (
        <TableErrorState title="Could not load roles" error={error} onRetry={refetch} retrying={isFetching} />
      )}

      <section aria-label="Roles" className="min-w-0 overflow-hidden rounded-xl border border-neutral-stroke bg-card shadow-sm">
        <div className="border-b p-3">
          <TableSearch
            value={search}
            onChange={setSearch}
            placeholder="Search roles…"
            label="Search roles"
          />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              {HEADERS.map((label) => (
                <TableHead key={label}>{label}</TableHead>
              ))}
              {showActions && <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableLoadingRow colSpan={HEADERS.length + (showActions ? 1 : 0)} label="Loading roles…" />
            ) : rows.length === 0 ? (
              <TableEmptyRow
                colSpan={HEADERS.length + (showActions ? 1 : 0)}
                title={search ? 'No roles match this search' : 'No roles found'}
                description={search
                  ? 'Try another role name, description, or creator.'
                  : canCreate
                    ? 'Create a role to give a team the right level of access.'
                    : 'Roles available to this workspace will appear here.'}
                actions={!search && canCreate && <Button size="sm" onClick={openCreate}><Plus />Create Role</Button>}
              />
            ) : (
              rows.map((role) => (
                <TableRow key={role._id}>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{role.name}</span>
                      {role.is_system && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] h-5 px-1.5 py-0 bg-prediction-bg text-prediction-content border-prediction-content/20"
                        >
                          System
                        </Badge>
                      )}
                    </span>
                  </TableCell>
                  <TableCell>{role.description}</TableCell>
                  <TableCell>{role.userCount ?? 0}</TableCell>
                  <TableCell>{`${role.permissions?.length ?? 0} / ${RESOURCES.length}`}</TableCell>
                  <TableCell>{creatorLabel(role.createdBy)}</TableCell>
                  <TableCell>{formatDate(role.createdAt)}</TableCell>
                  {showActions && (
                    <TableCell>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-primary"
                              aria-label={`Actions for ${role.name}`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 bg-white">
                            {canUpdate && (
                              <>
                                <DropdownMenuItem onSelect={() => openUsers(role)}>
                                  <Users className="h-4 w-4" />
                                  Manage Users
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => openPermissions(role)}>
                                  <SlidersHorizontal className="h-4 w-4" />
                                  Permissions
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => openEdit(role)}
                                  disabled={role.is_system}
                                >
                                  <Pencil className="h-4 w-4" />
                                  Edit Role
                                </DropdownMenuItem>
                              </>
                            )}
                            {canUpdate && canDelete && <DropdownMenuSeparator />}
                            {canDelete && (
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => handleDelete(role)}
                                disabled={deleteMutation.isPending || role.is_system}
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete Role
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>

      <RoleFormSheet
        key={editingRole?._id ?? 'new'}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        editingRole={editingRole}
      />

      <AlertDialog open={!!roleToDelete} onOpenChange={(open) => !open && setRoleToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this role?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{roleToDelete?.name}</strong> will be removed and the employees holding it
              will lose the access it grants. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

