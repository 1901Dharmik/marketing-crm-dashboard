import { useState } from 'react'
import { useNavigate } from 'react-router'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'
import { toast } from 'sonner'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useLinkedAccounts, useLinkGoogleAccount, useSessions, useUnlinkAccount,
  useRevokeAllSessions, useRevokeOtherSessions, useRevokeSession,
} from '@/services/organizationService'
import { useAuth } from '@/context/AuthContext'

const formatDateTime = (value) => (value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—')
const isMobile = (ua) => /Android|iPhone|iPad/i.test(ua || '')
const message = (error, fallback) => error?.response?.data?.message || fallback
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

/** Card with a titled header strip. */
function Section({ title, hint, action, children }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{title}</CardTitle>
        {hint && <CardDescription>{hint}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export default function SecurityPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const accountsQuery = useLinkedAccounts()
  const sessionsQuery = useSessions()
  const linkMutation = useLinkGoogleAccount()
  const unlinkMutation = useUnlinkAccount()
  const revokeMutation = useRevokeSession()
  const revokeOthersMutation = useRevokeOtherSessions()
  const revokeAllMutation = useRevokeAllSessions()
  const [confirm, setConfirm] = useState(null)

  const accounts = accountsQuery.data ?? []
  const sessions = sessionsQuery.data ?? []
  const googleAccount = accounts.find((account) => account.provider === 'google')
  const query = accountsQuery.isError ? accountsQuery : sessionsQuery
  const loading = accountsQuery.isLoading || sessionsQuery.isLoading
  const retrying = accountsQuery.isFetching || sessionsQuery.isFetching

  function linkGoogle(credentialResponse) {
    linkMutation.mutate(credentialResponse.credential, {
      onSuccess: () => toast.success('Google account linked.'),
      onError: (error) => toast.error(message(error, 'Could not link the Google account.')),
    })
  }

  function runConfirm() {
    const action = confirm
    if (!action) return
    setConfirm(null)
    const failed = (error) => toast.error(message(error, 'Could not complete that action.'))
    if (action.kind === 'unlink') {
      unlinkMutation.mutate(action.accountId, { onSuccess: () => toast.success('Account unlinked.'), onError: failed })
    } else if (action.kind === 'session') {
      revokeMutation.mutate(action.sessionId, {
        onSuccess: async () => {
          toast.success('Session revoked.')
          // Revoking the current session invalidates this browser's tokens too.
          if (action.current) { await logout(); navigate('/auth/login', { replace: true }) }
        },
        onError: failed,
      })
    } else if (action.kind === 'others') {
      revokeOthersMutation.mutate(undefined, { onSuccess: () => toast.success('All other sessions signed out.'), onError: failed })
    } else {
      revokeAllMutation.mutate(undefined, {
        onSuccess: async () => { await logout(); navigate('/auth/login', { replace: true }) },
        onError: failed,
      })
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl p-6">
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-h2 text-neutral-text">Security</h1>
          <p className="text-sm text-neutral-sub-content">Connected sign-in methods and the devices currently signed in.</p>
        </div>

        {loading ? (
          <div className="space-y-6" role="status" aria-busy="true" aria-label="Loading security settings">
            <Skeleton className="h-36 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : null}

        {!loading && query.isError ? (
          <Section title="Could not load security settings">
            <p className="text-sm text-neutral-sub-content">{message(query.error, 'Check your connection and try again.')}</p>
            <Button
              variant="outline" className="mt-3"
              onClick={() => Promise.all([accountsQuery.refetch(), sessionsQuery.refetch()])}
              disabled={retrying}
            >
              {retrying ? 'Retrying…' : 'Try again'}
            </Button>
          </Section>
        ) : null}

        {!loading && !query.isError ? (
          <>
            <Section title="Sign-in methods" hint="Ways you can sign in to this account.">
              <ul className="divide-y divide-neutral-stroke">
                <li className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-neutral-text">Email and password</p>
                    <p className="mt-0.5 text-[13px] text-neutral-sub-content">Always available on this account.</p>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </li>
                {googleAccount && (
                  <li className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-neutral-text">Google</p>
                      <p className="mt-0.5 text-[13px] text-neutral-sub-content">Linked for one-tap sign-in.</p>
                    </div>
                    <Button
                      variant="outline" size="sm"
                      onClick={() => setConfirm({ kind: 'unlink', accountId: googleAccount._id || googleAccount.id })}
                    >
                      Unlink
                    </Button>
                  </li>
                )}
              </ul>

              {!googleAccount && (
                <div className="mt-4">
                  {googleClientId ? (
                    <GoogleOAuthProvider clientId={googleClientId}>
                      <GoogleLogin onSuccess={linkGoogle} onError={() => toast.error('Google sign-in was cancelled.')} text="continue_with" shape="rectangular" />
                    </GoogleOAuthProvider>
                  ) : (
                    <p className="rounded-lg border border-dashed border-neutral-stroke p-3 text-[13px] text-neutral-sub-content">
                      Google linking is unavailable until <code className="rounded bg-muted px-1">VITE_GOOGLE_CLIENT_ID</code> is configured.
                    </p>
                  )}
                </div>
              )}
            </Section>

            <Section
              title="Active sessions"
              hint="Devices signed in to this account. Revoke anything you do not recognise."
              action={sessions.length > 1 ? (
                <div className="flex shrink-0 gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setConfirm({ kind: 'others' })} disabled={revokeOthersMutation.isPending}>
                    Sign out others
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setConfirm({ kind: 'all' })} disabled={revokeAllMutation.isPending}>
                    Sign out everywhere
                  </Button>
                </div>
              ) : null}
            >
              {sessions.length ? (
                <ul className="divide-y divide-neutral-stroke">
                  {sessions.map((session) => (
                    <li key={session._id} className="flex flex-wrap items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-text">{session.userAgent || 'Unknown device'}</p>
                        <p className="mt-0.5 text-[13px] text-neutral-sub-content">
                          {isMobile(session.userAgent) ? 'Mobile · ' : ''}
                          {session.ip || 'Unknown address'} · Signed in {formatDateTime(session.createdAt)}
                        </p>
                      </div>
                      {session.current && <Badge variant="info">Current</Badge>}
                      <Button
                        variant="ghost" size="sm"
                        aria-label={session.current ? 'Sign out this device' : `Revoke session ${session._id}`}
                        onClick={() => setConfirm({ kind: 'session', sessionId: session._id, current: Boolean(session.current), label: session.userAgent || 'this device' })}
                      >
                        {session.current ? 'Sign out' : 'Revoke'}
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-neutral-sub-content">No active sessions. Signed-in devices will appear here.</p>
              )}
            </Section>

            <Section title="Data protection" hint="How this workspace handles your content.">
              <p className="text-sm text-neutral-sub-content">
                Passwords are stored as salted hashes and never leave the server in plain text. Signing out everywhere
                invalidates every refresh token for this account at once.
              </p>
            </Section>
          </>
        ) : null}
      </div>

      <AlertDialog open={Boolean(confirm)} onOpenChange={(open) => { if (!open) setConfirm(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === 'unlink' ? 'Unlink Google?'
                : confirm?.kind === 'others' ? 'Sign out other devices?'
                  : confirm?.kind === 'all' ? 'Sign out everywhere?'
                    : 'Sign out this device?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === 'unlink' ? 'You will need to use your password to sign in from now on.'
                : confirm?.kind === 'others' ? 'Every other device is signed out. This one stays signed in.'
                  : confirm?.kind === 'all' ? 'You are signed out everywhere, including this device, and returned to the sign-in page.'
                    : `${confirm?.label} is signed out immediately.${confirm?.current ? ' That includes this browser.' : ''}`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={runConfirm}
              className={confirm?.kind === 'unlink' ? undefined : 'bg-destructive text-destructive-foreground hover:bg-error-header'}
            >
              {confirm?.kind === 'unlink' ? 'Unlink' : 'Sign out'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
