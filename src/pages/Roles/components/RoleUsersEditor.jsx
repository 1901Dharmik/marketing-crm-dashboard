import { useCallback, useMemo, useState } from 'react'
import { ArrowLeft, Loader2, UserPlus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useGetRoleUsers, useAssignRoleUser, useRemoveRoleUser } from '@/services/roleService'
import { useGetUsers } from '@/services/userService'
import Dropdown from '@/components/shared/Dropdown'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  TableEmptyRow,
  TableEmptyState,
  TableErrorState,
  TableLoadingRow,
  TablePageHeader,
  TableSearch,
} from '@/components/shared/TablePageChrome'

export default function RoleUsersEditor({ role, onBack }) {
  const {
    data: usersResponse,
    isLoading: isLoadingUsers,
    isFetching: isFetchingUsers,
    isError: isUsersError,
    error: usersError,
    refetch: refetchUsers,
  } = useGetRoleUsers(role._id)
  const {
    data: allUsersResponse,
    isLoading: isLoadingAllUsers,
    isFetching: isFetchingAllUsers,
    isError: isAllUsersError,
    error: allUsersError,
    refetch: refetchAllUsers,
  } = useGetUsers({ limit: 100 })

  const assignMutation = useAssignRoleUser()
  const removeMutation = useRemoveRoleUser()

  const [selectedOption, setSelectedOption] = useState('')
  const [search, setSearch] = useState('')

  // The endpoint returns { list, total }.
  const assignedUsers = usersResponse?.list

  const assignedRows = useMemo(() => {
    const list = assignedUsers ?? []
    const query = search.trim().toLowerCase()
    if (!query) return list
    return list.filter((user) =>
      [user.username, user.email].some((field) => String(field ?? '').toLowerCase().includes(query))
    )
  }, [assignedUsers, search])
  const allUsers = allUsersResponse?.rows ?? []

  // Users are matched on user_id: that is what the assign route takes.
  const availableUsers = allUsers.filter(
    (user) => !(assignedUsers ?? []).some((assigned) => assigned.user_id === user.user_id)
  )

  const optionLabel = (user) => `${user.username} (${user.email})`
  const availableOptions = availableUsers.map(optionLabel)

  const handleAssign = () => {
    const selected = availableUsers.find((user) => optionLabel(user) === selectedOption)
    if (!selected) {
      toast.error('Please select a user to assign')
      return
    }
    assignMutation.mutate(
      { id: role._id, user_id: selected.user_id },
      {
        onSuccess: () => {
          toast.success('User assigned successfully')
          setSelectedOption('')
        },
        onError: (err) => toast.error(err?.response?.data?.message || 'Failed to assign user'),
      }
    )
  }

  const handleRemove = useCallback((userId) => {
    removeMutation.mutate(
      { id: role._id, userId },
      {
        onSuccess: () => toast.success('User removed successfully'),
        onError: (err) => toast.error(err?.response?.data?.message || 'Failed to remove user'),
      }
    )
  }, [removeMutation, role._id])

  return (
    <main className="mx-auto flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex min-w-0 items-start gap-3">
        <Button variant="ghost" size="icon-sm" onClick={onBack} className="mt-1 shrink-0 rounded-full" aria-label="Back to roles">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <TablePageHeader
            title={`${role.name} users`}
            description="Assign workspace accounts to this role or remove access. Changes take effect immediately."
            badge={role.is_system && <Badge variant="secondary" className="text-[10px]">System role</Badge>}
            actions={(
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-end">
                <div className="w-full sm:w-72">
                  <label htmlFor="assign-user" className="mb-1.5 block text-sm font-medium">Assign user</label>
                  <Dropdown
                    options={availableOptions}
                    selectedOption={selectedOption}
                    onSelect={setSelectedOption}
                    placeholder={isLoadingAllUsers ? 'Loading users…' : 'Select a user'}
                    width="w-full"
                  />
                </div>
                <Button onClick={handleAssign} disabled={!selectedOption || assignMutation.isPending || isLoadingAllUsers || isAllUsersError} className="h-9">
                  {assignMutation.isPending
                    ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    : <UserPlus className="h-4 w-4 mr-2" />}
                  Assign user
                </Button>
              </div>
            )}
          />
        </div>
      </div>

      {isAllUsersError && (
        <TableErrorState title="Could not load users to assign" error={allUsersError} onRetry={refetchAllUsers} retrying={isFetchingAllUsers} />
      )}
      {isUsersError && (
        <TableErrorState title="Could not load role members" error={usersError} onRetry={refetchUsers} retrying={isFetchingUsers} />
      )}

      {allUsers.length > 0 && availableUsers.length === 0 && (
        <p className="mb-4 text-xs text-neutral-content">Every user already holds this role.</p>
      )}

      {/* ── Assigned Users ── */}
      {(assignedUsers ?? []).length === 0 && !isLoadingUsers && !isUsersError ? (
        <section className="overflow-hidden rounded-xl border border-neutral-stroke bg-card shadow-sm">
          <TableEmptyState
            title="No users assigned"
            description="Select a workspace user above to grant this role. They inherit its permissions immediately."
          />
        </section>
      ) : (
        <section aria-label="Assigned role users" className="min-w-0 overflow-hidden rounded-xl border border-neutral-stroke bg-card shadow-sm">
          <div className="border-b p-3">
            <TableSearch
              value={search}
              onChange={setSearch}
              placeholder="Search name or email…"
              label="Search assigned users"
            />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingUsers && !(assignedUsers ?? []).length ? (
                <TableLoadingRow colSpan={4} label="Loading role members…" />
              ) : assignedRows.length === 0 ? (
                <TableEmptyRow
                  colSpan={4}
                  title="No users match this search"
                  description="Try another name or email address."
                />
              ) : (
                assignedRows.map((user) => {
                  const isActive = !user.blocked
                  return (
                    <TableRow key={user.user_id}>
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={isActive
                            ? 'border-success-header/20 bg-success-bg text-success-header'
                            : 'border-neutral-stroke bg-neutral-background text-neutral-content'}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleRemove(user.user_id)}
                            disabled={removeMutation.isPending}
                            className="text-muted-foreground hover:text-destructive"
                            aria-label={`Remove ${user.username} from this role`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </section>
      )}
    </main>
  )
}
