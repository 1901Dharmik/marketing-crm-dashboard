import { useState, useMemo } from 'react'
import { ArrowLeft, Loader2, CheckCheck, X, Info, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TablePageHeader } from '@/components/shared/TablePageChrome'
import { useUpdateRole } from '@/services/roleService'
import { RESOURCES, ACTIONS } from '@/config/resources'
import { toast } from 'sonner'

/** Converts the backend's flat array into { [resource]: Set<action> }. */
function permissionsToMap(permissions = []) {
  const map = {}
  permissions.forEach(({ resource, actions }) => {
    map[resource] = new Set(actions || [])
  })
  return map
}

/** Converts the map back to the backend array format, dropping empty rows. */
function mapToPermissions(map) {
  return Object.entries(map)
    .filter(([, actions]) => actions.size > 0)
    .map(([resource, actions]) => ({ resource, actions: [...actions] }))
}

export default function RolePermissionEditor({ role, onBack }) {
  const updateMutation = useUpdateRole()

  const [permMap, setPermMap] = useState(() => permissionsToMap(role.permissions))

  // Derived, not stored: dirty is exactly "differs from what the server has".
  const savedMap = useMemo(() => permissionsToMap(role.permissions), [role.permissions])
  const isDirty = useMemo(
    () =>
      RESOURCES.some((r) => {
        const a = permMap[r.key] ?? new Set()
        const b = savedMap[r.key] ?? new Set()
        return a.size !== b.size || [...a].some((action) => !b.has(action))
      }),
    [permMap, savedMap]
  )

  const isSystem = !!role.is_system

  const isResourceAllSelected = (resource) => ACTIONS.every((a) => permMap[resource]?.has(a.key))
  const isResourcePartiallySelected = (resource) => {
    const set = permMap[resource]
    if (!set || set.size === 0) return false
    return !ACTIONS.every((a) => set.has(a.key))
  }
  const isActionAllSelected = (actionKey) => RESOURCES.every((r) => permMap[r.key]?.has(actionKey))

  const toggle = (resource, action) => {
    if (isSystem) return
    setPermMap((prev) => {
      const next = { ...prev }
      const set = new Set(next[resource] || [])
      if (set.has(action)) set.delete(action)
      else set.add(action)
      next[resource] = set
      return next
    })
  }

  const toggleResource = (resource) => {
    if (isSystem) return
    const allSelected = isResourceAllSelected(resource)
    setPermMap((prev) => {
      const next = { ...prev }
      next[resource] = allSelected ? new Set() : new Set(ACTIONS.map((a) => a.key))
      return next
    })
  }

  const toggleAction = (actionKey) => {
    if (isSystem) return
    const allSelected = isActionAllSelected(actionKey)
    setPermMap((prev) => {
      const next = { ...prev }
      RESOURCES.forEach(({ key }) => {
        const set = new Set(next[key] || [])
        if (allSelected) set.delete(actionKey)
        else set.add(actionKey)
        next[key] = set
      })
      return next
    })
  }

  const clearAll = () => {
    if (isSystem) return
    setPermMap({})
  }

  const handleSave = () => {
    updateMutation.mutate(
      {
        id: role._id,
        data: { name: role.name, description: role.description, permissions: mapToPermissions(permMap) },
      },
      {
        onSuccess: (res) => toast.success(res?.message || 'Permissions saved successfully'),
        onError: (err) => toast.error(err?.response?.data?.message || 'Failed to save permissions'),
      }
    )
  }

  const totalGranted = useMemo(
    () => Object.values(permMap).reduce((sum, set) => sum + set.size, 0),
    [permMap]
  )

  const renderResourceCell = (resource) => {
    const Icon = resource.icon
    const allSelected = isResourceAllSelected(resource.key)
    const partlySelected = isResourcePartiallySelected(resource.key)

    return (
      <div className="flex min-w-52 items-center gap-2.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Checkbox
              checked={allSelected ? true : partlySelected ? 'indeterminate' : false}
              onCheckedChange={() => toggleResource(resource.key)}
              disabled={isSystem}
              aria-label={`${allSelected ? 'Remove all' : 'Grant all'} permissions for ${resource.label}`}
            />
          </TooltipTrigger>
          <TooltipContent>{allSelected ? 'Remove all' : 'Grant all'} for {resource.label}</TooltipContent>
        </Tooltip>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-light">
          <Icon className="size-4 text-primary" aria-hidden="true" />
        </span>
        <span className="truncate text-sm font-medium">{resource.label}</span>
      </div>
    )
  }

  const renderActionCell = (resource, action) => (
    <div className="flex min-w-16 justify-center">
      <Checkbox
        checked={permMap[resource.key]?.has(action.key) ?? false}
        onCheckedChange={() => toggle(resource.key, action.key)}
        disabled={isSystem}
        aria-label={`${action.label} permission for ${resource.label}`}
      />
    </div>
  )

  return (
    <TooltipProvider>
      <main className="mx-auto flex h-full w-full min-w-0 flex-col gap-4 p-4">
        <div className="flex min-w-0 items-start gap-3">
          <Button variant="ghost" size="icon-sm" onClick={onBack} className="mt-1 shrink-0 rounded-full" aria-label="Back to roles">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <TablePageHeader
              title={`${role.name} permissions`}
              description={`${totalGranted} permission${totalGranted !== 1 ? 's' : ''} granted across ${RESOURCES.length} resources. Toggle a cell to edit, or use the row/column controls for bulk changes.`}
              badge={isSystem && <Badge variant="secondary" className="text-[10px]">System role</Badge>}
              actions={(
                <div className="flex flex-wrap items-center gap-2">
            {/* Renders only while there is something to undo, so the header
                never shows a control that does nothing. */}
            {!isSystem && isDirty && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPermMap(permissionsToMap(role.permissions))}
                  className="text-muted-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1" />
                  Discard
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Clear All
                </Button>
              </>
            )}
            <Button onClick={handleSave} disabled={updateMutation.isPending || isSystem || !isDirty} size="sm">
              {updateMutation.isPending
                ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                : <CheckCheck className="h-3.5 w-3.5 mr-1.5" />}
              Save Permissions
            </Button>
                </div>
              )}
            />
          </div>
        </div>

        {isSystem && (
          <Alert className="mb-4">
            <Info className="h-4 w-4" />
            <AlertDescription>
              System roles have fixed permissions and cannot be modified.
            </AlertDescription>
          </Alert>
        )}

        {/* ── Permission Matrix ── */}
        <section aria-label="Role permission matrix" className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl border border-neutral-stroke bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-52">Resource</TableHead>
                {ACTIONS.map((action) => {
                  const allSelected = isActionAllSelected(action.key)
                  const partlySelected = RESOURCES.some((resource) => permMap[resource.key]?.has(action.key))

                  return (
                    <TableHead key={action.key}>
                      <div className="flex min-w-16 flex-col items-center gap-1.5 py-1">
                        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-content">{action.label}</span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Checkbox
                              checked={allSelected ? true : partlySelected ? 'indeterminate' : false}
                              onCheckedChange={() => toggleAction(action.key)}
                              disabled={isSystem}
                              aria-label={`${allSelected ? 'Remove' : 'Grant'} ${action.label} for every resource`}
                            />
                          </TooltipTrigger>
                          <TooltipContent>{allSelected ? 'Remove' : 'Grant'} {action.label} for every resource</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {RESOURCES.map((resource) => (
                <TableRow key={resource.key}>
                  <TableCell>{renderResourceCell(resource)}</TableCell>
                  {ACTIONS.map((action) => (
                    <TableCell key={action.key}>{renderActionCell(resource, action)}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </main>
    </TooltipProvider>
  )
}
