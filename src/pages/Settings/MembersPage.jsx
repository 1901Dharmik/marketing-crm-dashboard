import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Crown, User, UserCog } from 'lucide-react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  useChangeMemberRole, useCurrentOrganization, useInviteOrganizationMember, useOrganizationMembers,
  useOrganizations, useRemoveOrganizationMember, useRevokeOrganizationInvite, useTransferOrganizationOwnership,
} from '@/services/organizationService'
import { useAuth } from '@/context/AuthContext'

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

/** Card with a titled header strip. */
function Section({ title, hint, children }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{title}</CardTitle>
        {hint && <CardDescription>{hint}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const inviteSchema = z.object({
  email: z.string().trim().regex(EMAIL_RE, 'Enter a valid email address.'),
  role: z.enum(['MEMBER', 'ADMIN']),
})
const message = (error, fallback) => error?.response?.data?.message || fallback
const formatDate = (value) => (value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—')

export default function MembersPage() {
  const { user } = useAuth()
  const orgsQuery = useOrganizations()
  const orgQuery = useCurrentOrganization({ enabled: Boolean(orgsQuery.data?.activeOrganizationId) })
  const membersQuery = useOrganizationMembers({ enabled: Boolean(orgsQuery.data?.activeOrganizationId) })
  const inviteMutation = useInviteOrganizationMember()
  const roleMutation = useChangeMemberRole()
  const removeMutation = useRemoveOrganizationMember()
  const revokeMutation = useRevokeOrganizationInvite()
  const transferMutation = useTransferOrganizationOwnership()
  const [confirm, setConfirm] = useState(null)

  const org = orgQuery.data
  const { members, invites } = membersQuery.data ?? { members: [], invites: [] }
  const canManage = ['OWNER', 'ADMIN'].includes(org?.role)
  const isOwner = org?.role === 'OWNER'
  const transferable = members.filter((member) => member.role !== 'OWNER')
  const query = orgsQuery.isError ? orgsQuery : membersQuery
  const loading = orgsQuery.isLoading || membersQuery.isLoading

  const inviteForm = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'MEMBER' },
  })

  function sendInvite(values) {
    inviteMutation.mutate(values, {
      onSuccess: () => { inviteForm.reset(); toast.success(`Invitation sent to ${values.email}.`) },
      onError: (error) => toast.error(message(error, 'Could not send the invitation.')),
    })
  }

  function changeRole(userId, nextRole) {
    roleMutation.mutate({ userId, role: nextRole }, {
      onSuccess: () => toast.success('Role updated.'),
      onError: (error) => toast.error(message(error, 'Could not update the role.')),
    })
  }

  function runConfirm() {
    const action = confirm
    if (!action) return
    setConfirm(null)
    const failed = (error) => toast.error(message(error, 'Could not complete that action.'))
    if (action.kind === 'remove') {
      removeMutation.mutate(action.userId, {
        onSuccess: () => toast.success(action.self ? 'You left the organization.' : 'Member removed.'),
        onError: failed,
      })
    } else if (action.kind === 'revoke') {
      revokeMutation.mutate(action.inviteId, { onSuccess: () => toast.success('Invitation revoked.'), onError: failed })
    } else {
      transferMutation.mutate(action.userId, { onSuccess: () => toast.success('Ownership transferred.'), onError: failed })
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl p-6">
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-h2 text-neutral-text">Members</h1>
          <p className="text-sm text-neutral-sub-content">Invite teammates, set their roles, and manage ownership of this workspace.</p>
        </div>

        {loading ? (
          <div className="space-y-6" role="status" aria-busy="true" aria-label="Loading members">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
          </div>
        ) : null}

        {!loading && query.isError ? (
          <Section title="Could not load members">
            <p className="text-sm text-neutral-sub-content">{message(query.error, 'Check your connection and try again.')}</p>
            <Button variant="outline" className="mt-3" onClick={() => query.refetch()} disabled={query.isFetching}>
              {query.isFetching ? 'Retrying…' : 'Try again'}
            </Button>
          </Section>
        ) : null}

        {!loading && !query.isError && !org ? (
          <Section title="No workspace selected">
            <p className="text-sm text-neutral-sub-content">Create or select a workspace before managing members.</p>
          </Section>
        ) : null}

        {!loading && !query.isError && org && canManage ? (
          <Section title="Invite a member" hint="They get an email with a link to join this workspace.">
            <Form {...inviteForm}>
            <form onSubmit={inviteForm.handleSubmit(sendInvite)}>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-start">
                <FormField
                  control={inviteForm.control} name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="teammate@company.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={inviteForm.control} name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MEMBER">Member</SelectItem>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="sm:mt-6" disabled={inviteMutation.isPending}>
                  {inviteMutation.isPending ? 'Sending…' : 'Send invite'}
                </Button>
              </div>
            </form>
            </Form>
          </Section>
        ) : null}

        {!loading && !query.isError && org ? (
          <Section title="People" hint="Everyone with access to this workspace.">
            <ul className="divide-y divide-neutral-stroke">
              {members.map((member) => {
                const id = member.userId || member._id
                const isSelf = member.email?.toLowerCase() === user?.email?.toLowerCase()
                const canEditRole = isOwner && member.role !== 'OWNER'
                const canRemove = member.role !== 'OWNER' && (isOwner || (org.role === 'ADMIN' && member.role === 'MEMBER') || isSelf)
                return (
                  <li key={id || member.email} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-text">
                        {member.name || member.email}
                        {isSelf && <span className="ml-1.5 text-[13px] font-normal text-neutral-sub-content">(you)</span>}
                      </p>
                      {member.name && <p className="mt-0.5 truncate text-[13px] text-neutral-sub-content">{member.email}</p>}
                    </div>
                    {canEditRole ? (
                      <Select value={member.role} onValueChange={(value) => changeRole(id, value)} disabled={roleMutation.isPending}>
                        <SelectTrigger className="w-32" aria-label={`Role for ${member.email}`}><SelectValue placeholder="Role" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MEMBER">Member</SelectItem>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <RoleBadge role={member.role} />
                    )}
                    {canRemove && (
                      <Button
                        variant="ghost" size="sm"
                        aria-label={isSelf ? 'Leave organization' : `Remove ${member.email}`}
                        onClick={() => setConfirm({ kind: 'remove', userId: isSelf ? 'me' : id, self: isSelf, label: isSelf ? 'You' : (member.name || member.email) })}
                      >
                        {isSelf ? 'Leave' : 'Remove'}
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
          </Section>
        ) : null}

        {!loading && !query.isError && org && invites.length > 0 ? (
          <Section title="Pending invitations" hint="Invitations that have not been accepted yet.">
            <ul className="divide-y divide-neutral-stroke">
              {invites.map((invite) => (
                <li key={invite._id || invite.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-text">{invite.email}</p>
                    <p className="mt-0.5 text-[13px] text-neutral-sub-content">Sent {formatDate(invite.createdAt)}</p>
                  </div>
                  <RoleBadge role={invite.role} />
                  {canManage && (
                    <Button
                      variant="ghost" size="sm" aria-label={`Revoke invitation for ${invite.email}`}
                      onClick={() => setConfirm({ kind: 'revoke', inviteId: invite._id || invite.id, label: invite.email })}
                    >
                      Revoke
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {!loading && !query.isError && isOwner && transferable.length > 0 ? (
          <Section title="Transfer ownership" hint="You stay on as an admin and cannot undo this yourself.">
            <ul className="divide-y divide-neutral-stroke">
              {transferable.map((member) => (
                <li key={member.userId || member._id || member.email} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-text">{member.name || member.email}</p>
                    <p className="mt-0.5 truncate text-[13px] text-neutral-sub-content">{member.email}</p>
                  </div>
                  <RoleBadge role={member.role} />
                  <Button
                    variant="outline" size="sm"
                    onClick={() => setConfirm({ kind: 'transfer', userId: member.userId || member._id, label: member.name || member.email })}
                  >
                    Make owner
                  </Button>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>

      <AlertDialog open={Boolean(confirm)} onOpenChange={(open) => { if (!open) setConfirm(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === 'remove' ? (confirm.self ? 'Leave this organization?' : 'Remove this member?')
                : confirm?.kind === 'revoke' ? 'Revoke this invitation?'
                  : 'Transfer ownership?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === 'remove'
                ? `${confirm.label} will lose access to this workspace immediately.`
                : confirm?.kind === 'revoke'
                  ? `The invitation to ${confirm?.label} stops working straight away.`
                  : `${confirm?.label} becomes the owner. You keep admin access but lose owner-only controls.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={runConfirm}
              className={confirm?.kind === 'transfer' ? undefined : 'bg-destructive text-destructive-foreground hover:bg-error-header'}
            >
              {confirm?.kind === 'remove' ? 'Remove' : confirm?.kind === 'revoke' ? 'Revoke' : 'Transfer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
