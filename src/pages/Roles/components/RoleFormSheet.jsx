import { useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, AlertCircle } from 'lucide-react'
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field'
import { useCreateRole, useUpdateRole } from '@/services/roleService'
import { toast } from 'sonner'

export default function RoleFormSheet({ isOpen, onClose, editingRole }) {
  const createMutation = useCreateRole()
  const updateMutation = useUpdateRole()
  const isPending = createMutation.isPending || updateMutation.isPending

  // Seeded from props on mount; callers remount via `key` when the role
  // changes, which is why no effect is needed to resync.
  const [values, setValues] = useState(() => ({
    name: editingRole?.name || '',
    description: editingRole?.description || '',
  }))
  const [error, setError] = useState('')

  // System roles can be viewed but never saved through this sheet.
  const isSystem = !!editingRole?.is_system

  const setField = (field) => (event) => setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const onSubmit = (event) => {
    event.preventDefault()

    const name = values.name.trim()
    if (name.length < 2) {
      setError('Role name must be at least 2 characters.')
      return
    }

    const payload = {
      name,
      description: values.description.trim() || '',
      // preserve existing permissions when just editing name/description
      ...(editingRole && { permissions: editingRole.permissions ?? [] }),
    }

    const onSuccess = (res) => {
      toast.success(res?.message || (editingRole ? 'Role updated successfully' : 'Role created successfully'))
      onClose()
    }
    const onError = (err) => {
      setError(err?.response?.data?.message || (editingRole ? 'Failed to update role' : 'Failed to create role'))
    }

    if (editingRole) {
      updateMutation.mutate({ id: editingRole._id, data: payload }, { onSuccess, onError })
    } else {
      createMutation.mutate(payload, { onSuccess, onError })
    }
  }

  const nameError = error && values.name.trim().length < 2 ? error : null
  const rootError = error && !nameError ? error : null

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col h-full sm:max-w-[440px] p-0">
        <SheetHeader variant="fixed" className="shrink-0 px-6 py-4">
          <SheetTitle>{editingRole ? 'Edit Role' : 'Create Role'}</SheetTitle>
          <p className="text-xs text-muted-foreground">
            {isSystem
              ? 'System role — details are fixed.'
              : 'Name the role after the job it does, so it reads well on the employee form.'}
          </p>
        </SheetHeader>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {rootError && (
              <Alert variant="destructive" className="mb-5">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{rootError}</AlertDescription>
              </Alert>
            )}

            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="role-name">
                  Role Name <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="role-name"
                  value={values.name}
                  onChange={setField('name')}
                  placeholder="e.g. Marketing Manager"
                  disabled={isSystem}
                  aria-invalid={!!nameError}
                />
                <FieldError errors={nameError ? [{ message: nameError }] : []} />
              </Field>

              <Field>
                <FieldLabel htmlFor="role-description">Description</FieldLabel>
                <Textarea
                  id="role-description"
                  value={values.description}
                  onChange={setField('description')}
                  placeholder="What this role is allowed to do."
                  rows={4}
                  disabled={isSystem}
                />
              </Field>

              {isSystem && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    System roles are seeded by the application. Their permissions are fixed and
                    cannot be deleted.
                  </AlertDescription>
                </Alert>
              )}
            </FieldGroup>
          </div>

          <SheetFooter variant="fixed" className="shrink-0 flex-row justify-end gap-3 px-6 py-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              {isSystem ? 'Close' : 'Cancel'}
            </Button>
            {!isSystem && (
              <Button type="submit" disabled={isPending} className="min-w-[120px]">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingRole ? 'Save Changes' : 'Create Role'}
              </Button>
            )}
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
