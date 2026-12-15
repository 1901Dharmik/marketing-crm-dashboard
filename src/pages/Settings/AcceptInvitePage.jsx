import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { CheckCircle2, Crown, MailCheck, User, UserCog } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/context/AuthContext'
import { getInvitationPreview } from '@/services/authService'
import { useAcceptOrganizationInvite } from '@/services/organizationService'

const formatDateTime = (value) => (value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—')

const ROLES = {
  OWNER: { label: 'Owner', variant: 'default', Icon: Crown },
  ADMIN: { label: 'Admin', variant: 'info', Icon: UserCog },
  MEMBER: { label: 'Member', variant: 'secondary', Icon: User },
}

/** Organization role pill for the invitation preview. */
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

export default function AcceptInvitePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const acceptMutation = useAcceptOrganizationInvite()
  const token = searchParams.get('token')?.trim()
  const [accepted, setAccepted] = useState(false)
  const [preview, setPreview] = useState(null)
  const [previewError, setPreviewError] = useState('')
  const [loadingPreview, setLoadingPreview] = useState(Boolean(token))

  const returnPath = token ? `/accept-invitation?token=${encodeURIComponent(token)}` : '/accept-invitation'
  const invitedEmail = typeof preview?.email === 'string' ? preview.email.trim().toLowerCase() : ''
  const signedInEmail = typeof user?.email === 'string' ? user.email.trim().toLowerCase() : ''
  const emailMatches = Boolean(invitedEmail && signedInEmail && signedInEmail === invitedEmail)
  const error = token ? previewError : 'This invitation link is missing its token.'

  useEffect(() => {
    if (!token) return undefined
    let active = true
    getInvitationPreview(token)
      .then((result) => {
        if (!result || typeof result.email !== 'string' || typeof result.organization !== 'string' || typeof result.role !== 'string')
          throw new Error('The invitation details are incomplete. Ask the organization owner to resend the invitation.')
        if (active) setPreview(result)
      })
      .catch((e) => { if (active) setPreviewError(e?.response?.data?.message || e?.message || 'This invitation is invalid or expired.') })
      .finally(() => { if (active) setLoadingPreview(false) })
    return () => { active = false }
  }, [token])

  async function accept() {
    if (!token) return
    try {
      await acceptMutation.mutateAsync(token)
      setAccepted(true)
      toast.success('Invitation accepted. Welcome to the organization.')
    } catch (e) { toast.error(e?.response?.data?.message || 'Sign in with the invited email address and try again.') }
  }

  async function switchAccount() {
    if (!invitedEmail) return
    try { await logout() } catch { /* ignore */ }
    navigate(`/auth/login?email=${encodeURIComponent(invitedEmail)}`, { replace: true, state: { from: returnPath } })
  }

  const signIn = () => {
    if (!invitedEmail || !token) return
    navigate(`/auth/login?email=${encodeURIComponent(invitedEmail)}&inviteToken=${encodeURIComponent(token)}`, { state: { from: returnPath } })
  }
  const register = () => { if (token) navigate(`/auth/register?inviteToken=${encodeURIComponent(token)}`) }

  const title = accepted
    ? "You're on the team"
    : error ? 'Invitation unavailable'
      : preview ? `Invitation to ${preview.organization}` : 'Invitation ready'

  return (
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <div className="w-full max-w-170">
        <div className="mb-5 flex items-center justify-between px-1">
          <p className="text-sm font-semibold tracking-tight text-neutral-text">Marketing CRM</p>
          <Badge variant="outline" className="uppercase tracking-[0.12em]">Invitation</Badge>
        </div>

        <div className="rounded-xl border border-neutral-stroke bg-neutral-white px-6 py-8">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <span className={`flex size-12 items-center justify-center rounded-xl ${accepted ? 'bg-success-bg text-success-content' : 'bg-primary-light text-primary-brand'}`}>
              {accepted ? <CheckCircle2 className="size-6" aria-hidden="true" /> : <MailCheck className="size-6" aria-hidden="true" />}
            </span>

            <h1 className="mt-4 wrap-break-word text-h1 text-neutral-text">{title}</h1>

            {loadingPreview ? (
              <div className="mt-4 w-full space-y-3" role="status" aria-busy="true" aria-label="Loading invitation">
                <Skeleton className="mx-auto h-4 w-64" />
                <Skeleton className="mx-auto h-4 w-44" />
              </div>
            ) : (
              <>
                {!error && (
                  <p className="mt-2 max-w-sm wrap-break-word text-paragraph text-neutral-sub-content">
                    {accepted
                      ? 'Your organization is now active. Switch workspaces any time from your profile settings.'
                      : preview
                        ? `Sent to ${preview.email}. The invitation expires ${formatDateTime(preview.expiresAt)}.`
                        : 'Open the invitation link from your email.'}
                  </p>
                )}

                {!accepted && preview && (
                  <div className="mt-3"><RoleBadge role={preview.role} /></div>
                )}

                {error && (
                  <Empty role="alert" className="mt-4 w-full border border-error-content/30 bg-error-bg">
                    <EmptyHeader>
                      <EmptyMedia variant="icon" className="bg-error-bg text-error-content"><MailCheck /></EmptyMedia>
                      <EmptyTitle className="text-error-content">{error}</EmptyTitle>
                      <EmptyDescription className="text-error-content">
                        Ask the person who invited you to send a new invitation.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )}

                <div className="mt-6 flex w-full flex-col items-center gap-2">
                  {accepted ? (
                    <Button onClick={() => navigate('/settings/members', { replace: true })}>Open members</Button>
                  ) : preview && !isAuthenticated ? (
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                      <Button onClick={signIn}>Sign in with this email</Button>
                      <Button variant="outline" onClick={register}>Create account and join</Button>
                    </div>
                  ) : preview && isAuthenticated && emailMatches ? (
                    <Button disabled={acceptMutation.isPending} onClick={accept}>
                      {acceptMutation.isPending ? 'Accepting…' : 'Accept invitation'}
                    </Button>
                  ) : preview && isAuthenticated ? (
                    <div className="space-y-3">
                      <p className="wrap-break-word text-paragraph text-error-content">
                        You are signed in as {user?.email}, but this invitation was sent to {preview.email}.
                      </p>
                      <Button onClick={switchAccount}>Sign in as the invited user</Button>
                    </div>
                  ) : (
                    <Button variant="outline" onClick={() => navigate('/auth/login')}>Sign in</Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
