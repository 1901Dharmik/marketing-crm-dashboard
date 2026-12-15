import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { AlertTriangle, ArrowLeft, Check, Clipboard, Clock3, Inbox, LoaderCircle, Mail, RefreshCw, Send, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useDomain, useRemoveDomain, useSendTestEmail, useVerifyDomain } from '@/services/domainService'
import { DomainProgress, DomainStatus, PageHeading, StatePanel } from './domain-ui'
import { errorMessage, formatDate } from './domain-utils'

const recordLabel = (record) => {
  if (record.purpose?.includes('DKIM')) return 'DKIM'
  if (record.type === 'MX') return 'MX'
  if (record.purpose?.includes('SPF')) return 'SPF'
  if (record.purpose?.includes('DMARC')) return 'DMARC'
  return record.purpose || record.type
}

function CopyCell({ value }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
      toast.success('Copied')
    } catch {
      toast.error('Could not access clipboard.')
    }
  }
  return (
    <div className="flex min-w-0 items-start gap-2">
      <code className="min-w-0 flex-1 break-all whitespace-pre-wrap font-mono text-xs leading-5 text-neutral-text">{value}</code>
      <button
        type="button"
        onClick={copy}
        className="mt-0.5 shrink-0 rounded p-0.5 text-neutral-sub-content transition-colors hover:text-primary-brand"
      >
        {copied ? <Check className="size-3.5 text-success-header" /> : <Clipboard className="size-3.5" />}
      </button>
    </div>
  )
}

const RecordStatus = ({ status }) => {
  const value = String(status || 'PENDING').toUpperCase()
  const passed = value === 'SUCCESS' || value === 'VERIFIED'
  const failed = value === 'FAILED'
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium
      ${passed ? 'bg-success-bg text-success-header' : failed ? 'bg-error-bg text-error-header' : 'bg-warning-bg text-warning-header'}`}>
      {passed ? <Check className="size-3" /> : failed ? <AlertTriangle className="size-3" /> : <Clock3 className="size-3" />}
      {value === 'OPTIONAL' ? 'Recommended' : value === 'SUCCESS' ? 'Verified' : value.charAt(0) + value.slice(1).toLowerCase()}
    </span>
  )
}

function TestSendDialog({ domain, open, onOpenChange }) {
  const [to, setTo] = useState('')
  const [from, setFrom] = useState(`test@${domain.domain}`)
  const [subject, setSubject] = useState(`Test email from ${domain.domain}`)
  const [text, setText] = useState(`This is a test email sent using ${domain.domain}.`)
  const mutation = useSendTestEmail()
  const [accepted, setAccepted] = useState(null)

  const close = (next) => {
    if (!next && !mutation.isPending) { onOpenChange(false); setAccepted(null) }
    else onOpenChange(next)
  }
  const submit = async (event) => {
    event.preventDefault()
    try {
      const result = await mutation.mutateAsync({ to: to.trim(), from: from.trim(), subject: subject.trim(), text: text.trim() })
      setAccepted(result)
    } catch (err) {
      toast.error(errorMessage(err, 'SES did not accept this test email.'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-xl">
        {accepted ? (
          <>
            <DialogHeader>
              <DialogTitle>SES accepted the message</DialogTitle>
              <DialogDescription>Acceptance confirms SES queued the request. Delivery and tracking events arrive separately.</DialogDescription>
            </DialogHeader>
            <div className="space-y-1 rounded-lg border border-neutral-stroke bg-success-bg p-4 text-sm">
              <p><span className="font-medium text-success-header">Status:</span> <span className="text-neutral-content">{accepted.status || 'accepted'}</span></p>
              <p className="break-all"><span className="font-medium text-success-header">Message ID:</span> <code className="font-mono text-xs text-neutral-content">{accepted.messageId || 'Not returned'}</code></p>
              {accepted.configurationSet && <p><span className="font-medium text-success-header">Config set:</span> <span className="text-neutral-content">{accepted.configurationSet}</span></p>}
            </div>
            <DialogFooter><Button onClick={() => close(false)}>Done</Button></DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Send a test email</DialogTitle>
              <DialogDescription>Send one message from this verified domain. Delivery and event tracking are reported separately.</DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5"><Label htmlFor="test-to">Recipient</Label><Input id="test-to" type="email" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="you@example.com" /></div>
              <div className="space-y-1.5"><Label htmlFor="test-from">From address</Label><Input id="test-from" type="email" required value={from} onChange={(e) => setFrom(e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="test-subject">Subject</Label><Input id="test-subject" required maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="test-body">Message</Label><Textarea id="test-body" required rows={4} value={text} onChange={(e) => setText(e.target.value)} /></div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => close(false)}>Cancel</Button>
                <Button type="submit" disabled={mutation.isPending || !to.trim() || !from.trim() || !subject.trim() || !text.trim()}>
                  <Send />{mutation.isPending ? 'Sending…' : 'Send test email'}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function DomainDetail() {
  const { domainId } = useParams()
  const navigate = useNavigate()
  const { data: domain, isLoading, isError, error, refetch } = useDomain(domainId)
  const verifyMutation = useVerifyDomain()
  const deleteMutation = useRemoveDomain()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [testOpen, setTestOpen] = useState(false)

  const verify = async () => {
    try {
      const updated = await verifyMutation.mutateAsync(domainId)
      toast[updated.status === 'VERIFIED' ? 'success' : 'error'](
        updated.status === 'VERIFIED'
          ? 'Domain is verified and ready to send.'
          : updated.verificationError || 'DNS is not fully verified yet. Check the records and try again.'
      )
    } catch (verifyError) {
      toast.error(errorMessage(verifyError, 'Could not check DNS status.'))
      refetch()
    }
  }

  const remove = async () => {
    try {
      await deleteMutation.mutateAsync(domainId)
      toast.success('Sending domain removed')
      navigate('/marketing/settings/domains')
    } catch (deleteError) {
      toast.error(errorMessage(deleteError, 'Could not remove this sending domain.'))
    }
  }

  if (isLoading) return (
    <div className="p-3">
      <StatePanel title="Loading domain">
        <span className="inline-flex items-center gap-2"><LoaderCircle className="size-4 animate-spin" />Retrieving the SES identity and DNS records…</span>
      </StatePanel>
    </div>
  )

  if (isError || !domain) return (
    <div className="p-3">
      <Link to="/marketing/settings/domains" className="mb-4 inline-flex items-center gap-1.5 text-paragraph text-neutral-sub-content hover:text-neutral-text">
        <ArrowLeft className="size-4" />Sending domains
      </Link>
      <StatePanel title="Could not load this domain" tone="error" action={<Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>}>
        {errorMessage(error, 'The domain may have been removed or you may not have access.')}
      </StatePanel>
    </div>
  )

  const verified = domain.status === 'VERIFIED'
  const records = Array.isArray(domain.dnsRecords) ? domain.dnsRecords : []

  return (
    <div className="p-3">
      <Link to="/marketing/settings/domains" className="mb-1 inline-flex items-center gap-1.5 text-paragraph text-neutral-sub-content hover:text-neutral-text">
        <ArrowLeft className="size-4" />Sending domains
      </Link>

      <PageHeading
        title={domain.domain}
        description={`SES identity in ${domain.region} · Created ${formatDate(domain.createdAt)}`}
        action={
          <div className="flex flex-wrap gap-2">
            {verified && (
              <Button size="sm" onClick={() => setTestOpen(true)}>
                <Mail className="size-4" />Send test email
              </Button>
            )}
            <Button  variant="outline" disabled={verifyMutation.isPending} onClick={verify}>
              <RefreshCw className={`size-4 ${verifyMutation.isPending ? 'animate-spin' : ''}`} />
              {verifyMutation.isPending ? 'Checking…' : verified ? 'Check again' : 'Check DNS'}
            </Button>
            <Button  variant="outline" className="text-error-content hover:border-error-content hover:bg-error-bg" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" />Remove
            </Button>
          </div>
        }
      />

      <div className="space-y-4">

        {/* Verification status */}
        <Card sectioned>
          <CardHeader className="border-b bg-primary-light">
            <CardTitle>Verification status</CardTitle>
            <CardDescription>Current state of this SES identity and its DNS setup progress.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <DomainStatus status={domain.status} />
              {domain.lastCheckedAt && (
                <span className="text-paragraph text-neutral-sub-content">Last checked {formatDate(domain.lastCheckedAt)}</span>
              )}
            </div>
            <DomainProgress status={domain.status} />
          </CardContent>
        </Card>

        {/* Status banners */}
        {domain.status === 'PROVISIONING' && (
          <StatePanel title="Setting up your SES identity">
            The identity is being provisioned. Refresh this page in a moment to see its DNS records.
          </StatePanel>
        )}
        {domain.status === 'PENDING_DNS' && (
          <StatePanel title="Add these records, then verify">
            Publish the required records with your DNS provider. DNS updates can take time to propagate; use "Check DNS" after adding them.
          </StatePanel>
        )}
        {domain.status === 'FAILED' && (
          <StatePanel title="Verification needs attention" tone="error">
            {domain.verificationError || 'SES reports that one or more identity records are not verified. Compare the DNS values below with your provider and check again.'}
          </StatePanel>
        )}
        {verified && (
          <StatePanel title="This domain is ready to send" tone="success">
            Send from an address at <strong>{domain.domain}</strong>. Test-message delivery and open/click tracking are reported separately as SES events arrive.
          </StatePanel>
        )}

        {/* DNS records — PaginatedTable style */}
        <div className="flex min-w-0 w-full flex-col overflow-hidden rounded-lg border border-neutral-stroke bg-neutral-white">
          {/* header */}
          <div className="flex items-center gap-2 border-b border-neutral-stroke px-4 py-3 bg-primary-light">
            <ShieldCheck className="size-4 shrink-0 text-primary-brand" />
            <div>
              <p className="text-h4 text-neutral-text">DNS records</p>
              <p className="text-paragraph text-neutral-700">Copy each name and value exactly into your DNS provider.</p>
            </div>
          </div>

          {/* scrollable table */}
          <div className="relative w-full overflow-auto" style={{ scrollbarWidth: 'thin', overscrollBehavior: 'contain' }}>
            <Table className="w-full min-w-max">
              <TableHeader className="sticky top-0 z-20 bg-neutral-background">
                <TableRow className="border-neutral-stroke bg-neutral-background hover:bg-neutral-background">
                  <TableHead className="h-11 border-r border-neutral-stroke bg-neutral-background px-4 py-3 text-h4 text-neutral-content">Type</TableHead>
                  <TableHead className="h-11 border-r border-neutral-stroke bg-neutral-background px-4 py-3 text-h4 text-neutral-content">Purpose</TableHead>
                  <TableHead className="h-11 border-r border-neutral-stroke bg-neutral-background px-4 py-3 text-h4 text-neutral-content">Name / Host</TableHead>
                  <TableHead className="h-11 border-r border-neutral-stroke bg-neutral-background px-4 py-3 text-h4 text-neutral-content">Value / Target</TableHead>
                  <TableHead className="h-11 bg-neutral-background px-4 py-3 text-h4 text-neutral-content">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.length ? (
                  records.map((record, index) => {
                    const kind = recordLabel(record)
                    return (
                      <TableRow key={`${record.type}-${record.name}-${index}`} className="group border-neutral-stroke hover:bg-primary-light/50">
                        <TableCell className="border-r border-neutral-stroke px-4 py-3 text-neutral-text">
                          <span className="inline-flex items-center rounded-md bg-primary-light px-2 py-0.5 text-xs font-semibold text-primary-brand">
                            {record.type}{record.priority ? ` · ${record.priority}` : ''}
                          </span>
                        </TableCell>
                        <TableCell className="border-r border-neutral-stroke px-4 py-3 text-neutral-sub-content">
                          {kind}
                        </TableCell>
                        <TableCell className="w-72 max-w-72 border-r border-neutral-stroke px-4 py-3 align-top">
                          <CopyCell value={record.name} />
                        </TableCell>
                        <TableCell className="w-96 max-w-96 border-r border-neutral-stroke px-4 py-3 align-top">
                          <CopyCell value={record.value} />
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <RecordStatus status={record.status} />
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={5} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="rounded-full bg-neutral-stroke/30 p-4">
                          <Inbox className="size-7 text-neutral-content" />
                        </div>
                        <p className="text-paragraph font-semibold text-neutral-text">No DNS records yet</p>
                        <p className="text-paragraph text-neutral-sub-content">Refresh after SES identity setup finishes.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Info cards */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Card size="sm">
            <CardContent className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary-brand">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <p className="text-h4 text-neutral-text">What verification checks</p>
                <p className="mt-0.5 text-paragraph text-neutral-sub-content">The domain identity, DKIM signing, and custom MAIL FROM records must report success. DMARC is a recommendation and does not block sending.</p>
              </div>
            </CardContent>
          </Card>
          <Card size="sm">
            <CardContent className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary-brand">
                <Mail className="size-4" />
              </span>
              <div>
                <p className="text-h4 text-neutral-text">Sending and event tracking</p>
                <p className="mt-0.5 text-paragraph text-neutral-sub-content">Verification enables sending from this domain. Delivery, bounce, complaint, open, and click analytics depend on the backend configuration set and its SNS event destination.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {domain.domain}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the domain from this organization and deletes its SES identity. Mail sent from this domain will no longer be enabled through this setup.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); remove() }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteMutation.isPending ? 'Removing…' : 'Remove domain'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {verified && <TestSendDialog domain={domain} open={testOpen} onOpenChange={setTestOpen} />}
    </div>
  )
}
