import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Crown, User, UserCog } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useCreateOrganization, useCurrentOrganization, useOrganizations, useSwitchOrganization, useUpdateOrganization } from '@/services/organizationService'

const ROLES = {
  OWNER: { label: 'Owner', variant: 'default', Icon: Crown },
  ADMIN: { label: 'Admin', variant: 'info', Icon: UserCog },
  MEMBER: { label: 'Member', variant: 'secondary', Icon: User },
}

/** Organization role pill. Unknown roles fall back to the raw value, capitalized. */
function RoleBadge({ role }) {
  const key = String(role || 'MEMBER').toUpperCase()
  const { label, variant, Icon } = ROLES[key] ?? { label: key.toLowerCase(), variant: 'outline', Icon: User }
  return (
    <Badge variant={variant} className="gap-1 capitalize rounded-sm">
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

const canManage = (role) => ['OWNER', 'ADMIN'].includes(role)
const message = (error, fallback) => error?.response?.data?.message || fallback

/** `billingEmail` may be blank (leave the current contact) — the schema allows '' but not a malformed address. */
const profileSchema = z.object({
  name: z.string().trim().min(2, 'Use between 2 and 120 characters.').max(120, 'Use between 2 and 120 characters.'),
  billingEmail: z.union([z.literal(''), z.string().trim().email('Enter a valid email address.')]),
})
const createSchema = z.object({
  newName: z.string().trim().min(2, 'Use between 2 and 120 characters.').max(120, 'Use between 2 and 120 characters.'),
})

export default function ProfilePage() {
  const orgsQuery = useOrganizations()
  const orgQuery = useCurrentOrganization({ enabled: Boolean(orgsQuery.data?.activeOrganizationId) })
  const updateMutation = useUpdateOrganization()
  const createMutation = useCreateOrganization()
  const switchMutation = useSwitchOrganization()
  const org = orgQuery.data
  const editable = canManage(org?.role)

  const profileForm = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: '', billingEmail: '' } })
  const createForm = useForm({ resolver: zodResolver(createSchema), defaultValues: { newName: '' } })
  const name = useWatch({ control: profileForm.control, name: 'name' })
  const billingEmail = useWatch({ control: profileForm.control, name: 'billingEmail' })

  const activeId = orgsQuery.data?.activeOrganizationId
  const orgs = orgsQuery.data?.data ?? []
  const dirty = Boolean(org) && (name.trim() !== (org.name ?? '') || billingEmail.trim() !== (org.billingEmail ?? ''))

  const query = orgsQuery.isError ? orgsQuery : orgQuery
  const loading = orgsQuery.isLoading || (Boolean(activeId) && orgQuery.isLoading)

  // Re-seed when the active organization changes, so the form never shows another workspace's values.
  useEffect(() => {
    if (org) profileForm.reset({ name: org.name ?? '', billingEmail: org.billingEmail ?? '' })
  }, [org, profileForm])

  function saveProfile({ name: value, billingEmail: billing }) {
    const payload = { name: value }
    if (billing) payload.billingEmail = billing
    updateMutation.mutate(payload, {
      onSuccess: () => toast.success('Organization profile saved.'),
      onError: (error) => toast.error(message(error, 'Could not save the organization profile.')),
    })
  }

  function create({ newName }) {
    createMutation.mutate({ name: newName }, {
      onSuccess: () => { createForm.reset(); toast.success('Organization created and selected.') },
      onError: (error) => toast.error(message(error, 'Could not create the organization.')),
    })
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl p-6">
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-h2 text-neutral-text">Profile</h1>
          <p className="text-sm text-neutral-sub-content">The workspace identity your teammates see, and which organization new work belongs to.</p>
        </div>

        {loading ? (
          <div className="space-y-6" role="status" aria-busy="true" aria-label="Loading profile settings">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        ) : null}

        {!loading && query.isError ? (
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Could not load organizations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-neutral-sub-content">{message(query.error, 'Check your connection and try again.')}</p>
              <Button variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}>
                {query.isFetching ? 'Retrying…' : 'Try again'}
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {!loading && !query.isError && org ? (
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="truncate">{org.name}</CardTitle>
              <CardDescription className="truncate">{org.billingEmail || 'No billing contact on file'}</CardDescription>
              <CardAction><RoleBadge role={org.role} /></CardAction>
            </CardHeader>
            <CardContent>
              {editable ? (
                <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(saveProfile)}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={profileForm.control} name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organization name</FormLabel>
                          <FormControl>
                            <Input placeholder="Acme Marketing" {...field} />
                          </FormControl>
                          <FormDescription>Between 2 and 120 characters.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control} name="billingEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Billing email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="billing@company.com" {...field} />
                          </FormControl>
                          <FormDescription>Leave blank to keep the current billing contact.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-4 flex flex-col gap-3 border-t border-neutral-stroke pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-neutral-sub-content" role="status">
                      {dirty ? 'You have unsaved changes.' : 'All changes saved.'}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline" disabled={!dirty || updateMutation.isPending}
                        onClick={() => profileForm.reset({ name: org.name ?? '', billingEmail: org.billingEmail ?? '' })}
                      >
                        Discard
                      </Button>
                      <Button type="submit" disabled={!dirty || updateMutation.isPending}>
                        {updateMutation.isPending ? 'Saving…' : 'Save changes'}
                      </Button>
                    </div>
                  </div>
                </form>
                </Form>
              ) : (
                <p className="text-sm text-neutral-sub-content">
                  Only owners and admins can edit the workspace profile. Ask one to change it for you.
                </p>
              )}
            </CardContent>
          </Card>
        ) : null}

        {!loading && !query.isError ? (
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Your workspaces</CardTitle>
              <CardDescription>Switching changes where new sends, contacts, and invitations belong.</CardDescription>
            </CardHeader>
            <CardContent>
              {orgs.length ? (
                <ul className="divide-y divide-neutral-stroke">
                  {orgs.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-text">{item.name}</p>
                        <div className="mt-1"><RoleBadge role={item.role} /></div>
                      </div>
                      {item.id === activeId
                        ? <span className="text-xs font-medium text-success-content">Active</span>
                        : (
                          <Button
                            variant="outline" size="sm" disabled={switchMutation.isPending}
                            onClick={() => switchMutation.mutate(item.id, {
                              onSuccess: () => toast.success('Active organization switched.'),
                              onError: (error) => toast.error(message(error, 'Could not switch organization.')),
                            })}
                          >
                            Switch
                          </Button>
                        )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-neutral-sub-content">No workspaces yet. Create one below to get started.</p>
              )}
            </CardContent>
          </Card>
        ) : null}

        {!loading && !query.isError ? (
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Create a workspace</CardTitle>
              <CardDescription>Use separate workspaces for different brands or business units.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(create)}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <FormField
                    control={createForm.control} name="newName"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Organization name</FormLabel>
                        <FormControl>
                          <Input placeholder="Acme Marketing" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="sm:mt-6" disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Creating…' : 'Create workspace'}
                  </Button>
                </div>
              </form>
              </Form>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
}
