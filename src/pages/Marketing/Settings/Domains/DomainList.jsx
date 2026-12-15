import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, CircleCheckBig, CircleSlash, Clock3, Globe2, Plus, RefreshCw, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useDomains } from '@/services/domainService'
import { DomainStatus, PageHeading, StatusNotice } from './domain-ui'
import { formatDate } from './domain-utils'

export default function DomainList() {
  const navigate = useNavigate()
  const { data: domains = [], isLoading, isError, error, refetch, isFetching } = useDomains()
  const [search, setSearch] = useState('')

  const counts = useMemo(() => ({
    verified: domains.filter((domain) => domain.status === 'VERIFIED').length,
    pending: domains.filter((domain) => domain.status === 'PENDING_DNS' || domain.status === 'PROVISIONING').length,
    failed: domains.filter((domain) => domain.status === 'FAILED').length,
  }), [domains])

  const query = search.trim().toLowerCase()
  const visible = query ? domains.filter((domain) => domain.domain?.toLowerCase().includes(query)) : domains

  const open = (id) => navigate(`/marketing/settings/domains/${id}`)
  const addAction = <Button onClick={() => navigate('/marketing/settings/domains/new')}><Plus />Add domain</Button>

  return (
    <div className="p-3">
      <PageHeading
        // eyebrow="Email setup"
        title="Sending domains"
        description="Verify the domains your organization sends from. Add the DNS records at your DNS provider, then check their status here."
        action={addAction}
      />

      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Domains" value={domains.length} icon={Globe2} isLoading={isLoading} />
          <StatCard label="Verified" value={counts.verified} icon={CircleCheckBig} tone="success" isLoading={isLoading} />
          <StatCard label="Awaiting DNS" value={counts.pending} icon={Clock3} tone="warning" isLoading={isLoading} />
          <StatCard label="Needs attention" value={counts.failed} icon={CircleSlash} tone="error" isLoading={isLoading} />
        </div>

        <StatusNotice title="How verification works">
          Domain verification enables sending from your domain. Open and click tracking appears in analytics only after SES events are configured and the recipient interacts with a tracked message.
        </StatusNotice>

        {isLoading ? (
          <Card sectioned>
            <CardHeader className="border-b bg-primary-light">
              <CardTitle>Configured domains</CardTitle>
              <CardDescription>Domains this organization sends from and their verification state.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 px-4">
              <Skeleton className="h-9 w-full" />
              {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-12 w-full" />)}
            </CardContent>
          </Card>
        ) : isError ? (
          <Card sectioned>
            <CardHeader className="border-b bg-primary-light">
              <CardTitle>Configured domains</CardTitle>
              <CardDescription>Domains this organization sends from and their verification state.</CardDescription>
            </CardHeader>
            <CardContent className="px-4">
              <Empty className="border border-error-content/30 bg-error-bg">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><CircleSlash className="text-error-content" /></EmptyMedia>
                  <EmptyTitle>Could not load domains</EmptyTitle>
                  <EmptyDescription>{error?.response?.data?.message || error?.message || 'Check your connection and try again.'}</EmptyDescription>
                </EmptyHeader>
                <Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>
              </Empty>
            </CardContent>
          </Card>
        ) : domains.length === 0 ? (
          <Card sectioned>
            <CardHeader className="border-b bg-primary-light">
              <CardTitle>Configured domains</CardTitle>
              <CardDescription>Domains this organization sends from and their verification state.</CardDescription>
            </CardHeader>
            <CardContent className="px-4">
              <Empty className="border border-neutral-stroke">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><Globe2 /></EmptyMedia>
                  <EmptyTitle>No sending domains yet</EmptyTitle>
                  <EmptyDescription>Add a domain to create its SES identity and receive the DNS records needed for verification.</EmptyDescription>
                </EmptyHeader>
                {addAction}
              </Empty>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="border-b sm:grid-cols-[1fr_auto]">
              <CardTitle>Configured domains <span className="font-normal text-neutral-sub-content">{domains.length}</span></CardTitle>
              <CardDescription>Domains this organization sends from and their verification state.</CardDescription>
              <div className="flex flex-wrap items-center gap-2 sm:col-start-2 sm:row-span-2 sm:row-start-1">
                {domains.length > 3 && (
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-sub-content" aria-hidden="true" />
                    <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a domain" aria-label="Find a domain" className="h-8 w-full pl-9 pr-8 text-xs sm:w-56" />
                    {search && (
                      <Button type="button" variant="ghost" size="icon-xs" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-1 top-1/2 -translate-y-1/2">
                        <X />
                      </Button>
                    )}
                  </div>
                )}
                <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}><RefreshCw className={isFetching ? 'animate-spin' : ''} />Refresh</Button>
              </div>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">Domain</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">DKIM</TableHead>
                    <TableHead className="hidden md:table-cell">MAIL FROM</TableHead>
                    <TableHead className="hidden lg:table-cell">Created</TableHead>
                    <TableHead className="hidden lg:table-cell">Last checked</TableHead>
                    <TableHead className="pr-4 text-right"><span className="sr-only">Open details</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((domain) => (
                    <TableRow key={domain.id} className="group cursor-pointer" onClick={() => open(domain.id)}>
                      <TableCell className="pl-4">
                        <span className="block max-w-[16rem] truncate font-medium text-neutral-text">{domain.domain}</span>
                        <span className="text-paragraph text-neutral-sub-content md:hidden">
                          <DomainStatus status={domain.status} />
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell"><DomainStatus status={domain.status} /></TableCell>
                      <TableCell className="hidden text-neutral-sub-content md:table-cell">{domain.dkimStatus || 'PENDING'}</TableCell>
                      <TableCell className="hidden text-neutral-sub-content md:table-cell">{domain.mailFromStatus || 'PENDING'}</TableCell>
                      <TableCell className="hidden text-neutral-sub-content lg:table-cell">{formatDate(domain.createdAt)}</TableCell>
                      <TableCell className="hidden text-neutral-sub-content lg:table-cell">{formatDate(domain.lastCheckedAt)}</TableCell>
                      <TableCell className="pr-4 text-right">
                        <Button variant="ghost" size="icon-sm" aria-label={`Open ${domain.domain}`} onClick={(event) => { event.stopPropagation(); open(domain.id) }}>
                          <ArrowRight className="text-neutral-sub-content group-hover:text-primary-brand" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {visible.length === 0 && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={7} className="py-10 text-center text-paragraph text-neutral-sub-content">
                        No domain matches “{search.trim()}”.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

const TONES = {
  success: 'bg-success-bg text-success-content',
  warning: 'bg-warning-bg text-warning-content',
  error: 'bg-error-bg text-error-content',
}

function StatCard({ label, value, icon: Icon, tone, isLoading }) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center gap-3">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone ? TONES[tone] : 'bg-primary-light text-primary-brand'}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-paragraph text-neutral-sub-content">{label}</p>
          {isLoading
            ? <Skeleton className="mt-1 h-6 w-10" />
            : <p className="text-h2 tabular-nums text-neutral-text">{value}</p>}
        </div>
      </CardContent>
    </Card>
  )
}
