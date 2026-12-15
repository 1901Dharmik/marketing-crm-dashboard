import { useEffect, useMemo, useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js'
import { ArrowLeft, ArrowUpRight, CreditCard, Plus, RefreshCw, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { NavLink, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TableEmptyRow, TableLoadingRow, TableSearch } from '@/components/shared/TablePageChrome'
import { useCurrentOrganization, useBilling, useCreateAutoTopUpSetupIntent, useCreateBillingPortal, useCreateSubscriptionCheckout, useCreateTopUpCheckout, useUpdateAutoTopUp } from '@/services/organizationService'

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = publishableKey ? loadStripe(publishableKey) : null

const formatDate = (value) => (value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—')
const formatDateTime = (value) => (value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—')
const titleCase = (value) => String(value).replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())
const message = (error, fallback) => error?.response?.data?.message || fallback

function minorUnits(currency) {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits }
  catch { return 2 }
}
function parseAmount(value, currency) {
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount <= 0) return null
  const amountMinor = Math.round(amount * 10 ** minorUnits(currency))
  return Number.isSafeInteger(amountMinor) && amountMinor > 0 ? amountMinor : null
}
function majorValue(value, currency) {
  const digits = minorUnits(currency)
  return (Number(value || 0) / 10 ** digits).toFixed(digits)
}
/**
 * Every amount input goes through here, so one minor-unit parse is the only path money takes.
 * Zero is valid only for `minZero` (a balance threshold); on the way in it is `''`, because
 * `min="0"` has no fractional step, and `majorValue(0)` would otherwise render "500" as "5.00".
 */
function amountSchema(currency, minZero) {
  const rule = minZero
    ? z.union([z.literal(''), z.string().refine((v) => parseAmount(v, currency) !== null, 'Enter a balance threshold of zero or more.')])
    : z.string().refine((v) => parseAmount(v, currency) !== null, 'Enter an amount greater than zero.')
  return z.object({
    amount: rule.transform((v) => (minZero && v === '' ? 0 : parseAmount(v, currency))),
  })
}
function formatCurrency(minor, currency = 'INR') {
  try {
    const digits = minorUnits(currency)
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: digits }).format((Number(minor) || 0) / 10 ** digits)
  } catch {
    return `${currency} ${(Number(minor) || 0) / 100}`
  }
}
// Only https, or http on localhost, so a tampered checkout response cannot navigate elsewhere.
function openExternal(value) {
  try {
    const url = new URL(value)
    const local = ['localhost', '127.0.0.1'].includes(url.hostname)
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) throw new Error('Checkout returned an unsafe URL.')
    window.location.assign(url.toString())
    return true
  } catch (error) {
    toast.error(error.message || 'Could not open the billing page.')
    return false
  }
}

/** Card with a titled header strip and an optional action on the right. */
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

function CardSetupForm({ clientSecret, onComplete, billingEmail }) {
  const stripe = useStripe()
  const elements = useElements()
  const [pending, setPending] = useState(false)
  const [cardError, setCardError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!stripe || !elements) return
    setPending(true)
    setCardError('')
    try {
      const result = await stripe.confirmCardSetup(clientSecret, {
        payment_method: { card: elements.getElement(CardElement), billing_details: billingEmail ? { email: billingEmail } : undefined },
      })
      if (result.error) { setCardError(result.error.message || 'Card verification was not completed.'); return }
      onComplete()
    } catch (error) {
      setCardError(error.message || 'Could not verify the payment method.')
    } finally { setPending(false) }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="rounded-lg border border-neutral-stroke p-3">
        <CardElement options={{ hidePostalCode: false, style: { base: { fontSize: '14px', color: 'var(--neutral-text)', '::placeholder': { color: 'var(--neutral-sub-content)' } } } }} />
      </div>
      {cardError && <FieldError role="alert">{cardError}</FieldError>}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-[13px] text-neutral-sub-content">
          <ShieldCheck className="size-3.5 shrink-0 text-success-content" aria-hidden="true" />Card details go directly to Stripe.
        </p>
        <Button type="submit" size="sm" disabled={!stripe || pending}>{pending ? 'Verifying…' : 'Save payment method'}</Button>
      </div>
    </form>
  )
}

function Stat({ label, value, hint, icon: Icon, accent = false }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-sub-content">{label}</p>
        <p className={`mt-1.5 font-semibold tracking-tight text-neutral-text ${accent ? 'text-3xl tabular-nums' : 'text-lg capitalize'}`}>{value}</p>
        <p className="mt-1.5 text-[13px] text-neutral-sub-content">{hint}</p>
      </div>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary-brand">
        <Icon className="size-4" aria-hidden="true" />
      </span>
    </div>
  )
}

export default function BillingPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orgQuery = useCurrentOrganization()
  const billingQuery = useBilling()
  const refetchBilling = billingQuery.refetch
  const topUpMutation = useCreateTopUpCheckout()
  const subscriptionMutation = useCreateSubscriptionCheckout()
  const portalMutation = useCreateBillingPortal()
  const setupMutation = useCreateAutoTopUpSetupIntent()
  const updateAutoMutation = useUpdateAutoTopUp()
  const [autoForm, setAutoForm] = useState(null)
  const [setupSecret, setSetupSecret] = useState('')
  const [setupPending, setSetupPending] = useState(false)
  const [txSearch, setTxSearch] = useState('')
  const summary = billingQuery.data
  const currency = summary?.currency || 'INR'
  const digits = minorUnits(currency)
  const step = digits ? 1 / 10 ** digits : 1
  const orgId = orgQuery.data?.id || orgQuery.data?._id
  const currentAutoForm = autoForm?.organizationId === orgId ? autoForm : {
    organizationId: orgId,
    enabled: Boolean(summary?.autoTopUp?.enabled),
    threshold: majorValue(summary?.autoTopUp?.thresholdMinor, currency),
    amount: majorValue(summary?.autoTopUp?.amountMinor || 50000, currency),
  }
  const canManage = ['OWNER', 'ADMIN'].includes(orgQuery.data?.role)
  const stripeReady = Boolean(stripePromise)

  // The schema is rebuilt per render because it closes over `currency`; `useForm` only reads the resolver at submit time.
  const topUpForm = useForm({
    resolver: zodResolver(amountSchema(currency, false)),
    defaultValues: { amount: '500' },
  })
  const autoErrorForm = useForm({
    resolver: zodResolver(amountSchema(currency, true)),
    defaultValues: { amount: currentAutoForm.amount },
  })

  useEffect(() => {
    const topUp = searchParams.get('topup')
    const subscription = searchParams.get('subscription')
    if (!topUp && !subscription) return
    if (topUp === 'success' || subscription === 'success') {
      toast.success('Payment submitted. Your billing status updates as Stripe confirms it.')
      void refetchBilling()
    } else {
      toast.info('Checkout was closed. No payment was completed.')
    }
    navigate('/settings/billing', { replace: true })
  }, [navigate, refetchBilling, searchParams])

  function changeAutoForm(key, value) {
    const base = autoForm?.organizationId === orgId ? autoForm : currentAutoForm
    setAutoForm({ ...base, [key]: value })
  }

  // Re-seed from the loaded billing summary, so switching orgs never shows another workspace's amounts.
  useEffect(() => {
    if (summary) autoErrorForm.reset({ amount: currentAutoForm.amount })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-seed only on a real summary/org change, not on every keystroke
  }, [summary, orgId])

  const transactions = summary?.transactions ?? []
  const txRows = useMemo(() => {
    const query = txSearch.trim().toLowerCase()
    if (!query) return transactions
    return transactions.filter((transaction) =>
      [transaction.type, transaction.description, transaction.status, transaction.paymentReference, transaction.id]
        .some((field) => String(field ?? '').toLowerCase().includes(query))
    )
  }, [transactions, txSearch])

  function topUp(values) {
    topUpMutation.mutate({ amountMinor: values.amount, idempotencyKey: crypto.randomUUID() }, {
      onSuccess: (result) => { if (openExternal(result.url)) toast.success('Opening secure Stripe checkout…') },
      onError: (error) => toast.error(message(error, 'Could not start the checkout.')),
    })
  }
  function startSubscription() {
    subscriptionMutation.mutate(undefined, {
      onSuccess: (result) => { if (openExternal(result.url)) toast.success('Opening subscription checkout…') },
      onError: (error) => toast.error(message(error, 'Could not start the subscription checkout.')),
    })
  }
  function portal() {
    portalMutation.mutate(undefined, {
      onSuccess: (result) => openExternal(result.url),
      onError: (error) => toast.error(message(error, 'The billing portal is not available yet.')),
    })
  }
  function beginCardSetup() {
    if (!stripeReady) return toast.error('Add VITE_STRIPE_PUBLISHABLE_KEY to the frontend environment first.')
    setupMutation.mutate(undefined, {
      onSuccess: (result) => {
        if (!result.clientSecret) return toast.error('Stripe did not return a card setup client secret.')
        setSetupSecret(result.clientSecret)
      },
      onError: (error) => toast.error(message(error, 'Could not begin the card setup.')),
    })
  }
  function saveAutoTopUp(values) {
    // `values.amount` is already minor units (the schema's transform), and is 0 when blank and a threshold is allowed.
    const amountMinor = values.amount
    if (!amountMinor) return autoErrorForm.setError('amount', { message: 'Enter a recharge amount greater than zero.' })
    updateAutoMutation.mutate({ enabled: currentAutoForm.enabled, thresholdMinor: parseAmount(currentAutoForm.threshold, currency) ?? 0, amountMinor }, {
      onSuccess: () => toast.success(currentAutoForm.enabled ? 'Auto top-up is on.' : 'Auto top-up settings saved.'),
      onError: (error) => toast.error(message(error, 'Could not save auto top-up.')),
    })
  }
  // Stripe confirms the setup by webhook, so poll billing briefly instead of trusting the client callback.
  async function waitForSetupConfirmation() {
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => window.setTimeout(r, 2000))
      const result = await billingQuery.refetch()
      if (result.data?.autoTopUp?.paymentMethodReady) {
        setSetupPending(false); setSetupSecret('')
        toast.success('Payment method is ready for auto top-up.')
        return
      }
    }
    setSetupPending(false)
    toast.error('Stripe confirmed the card, but the backend has not received it yet. Refresh in a moment.')
  }
  function cardComplete() {
    setSetupSecret(''); setSetupPending(true)
    toast.success('Card verified. Waiting for the secure setup confirmation…')
    void queryClient.invalidateQueries({ queryKey: ['billing'] })
    void waitForSetupConfirmation()
  }

  const loading = orgQuery.isLoading || billingQuery.isLoading
  const errored = billingQuery.isError ? billingQuery : orgQuery
  const retrying = orgQuery.isFetching || billingQuery.isFetching

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl p-6">
      <div className="space-y-6">
        <div className="space-y-1">
          <NavLink
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-neutral-sub-content transition-colors hover:text-neutral-text"
          >
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
            Back to app
          </NavLink>
          <h1 className="text-h2 text-neutral-text">Billing &amp; credits</h1>
          <p className="text-sm text-neutral-sub-content">Manage prepaid credits, subscriptions, and automatic top-ups for this organization.</p>
        </div>

        {loading ? (
          <div className="space-y-6" role="status" aria-busy="true" aria-label="Loading billing">
            <div className="grid min-w-0 gap-6 sm:grid-cols-2">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Skeleton className="h-40 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
            <Skeleton className="h-56 rounded-xl" />
          </div>
        ) : null}

        {!loading && errored.isError ? (
          <Section title="Could not load billing">
            <p className="text-sm text-neutral-sub-content">{message(errored.error, 'Check your connection and try again.')}</p>
            <Button
              variant="outline" size="sm" className="mt-3"
              onClick={() => Promise.all([orgQuery.refetch(), billingQuery.refetch()])}
              disabled={retrying}
            >
              {retrying ? 'Retrying…' : 'Try again'}
            </Button>
          </Section>
        ) : null}

        {!loading && !errored.isError ? (
          <>
            <div className="grid min-w-0 gap-6 sm:grid-cols-2">
              <Stat
                accent
                label="Prepaid balance"
                value={formatCurrency(summary.prepaidBalanceMinor ?? 0, currency)}
                icon={Wallet}
                hint={<>{summary.billingMode || 'PREPAID'} · Available sending credits</>}
              />
              <Stat
                label="Subscription"
                value={summary.subscription ? titleCase(summary.subscription.status) : 'No recurring plan'}
                icon={CreditCard}
                hint={summary.subscription?.currentPeriodEnd
                  ? `Current period ends ${formatDate(summary.subscription.currentPeriodEnd)}`
                  : 'Start a plan when your team is ready.'}
              />
            </div>

            {canManage && (
              <div className="flex flex-wrap gap-2">
                {summary.subscription && ['active', 'trialing', 'past_due'].includes(summary.subscription.status) ? (
                  <Button variant="outline" size="sm" onClick={portal} disabled={portalMutation.isPending}>
                    {portalMutation.isPending ? 'Opening…' : 'Manage subscription'}<ArrowUpRight />
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={startSubscription} disabled={subscriptionMutation.isPending}>
                    {subscriptionMutation.isPending ? 'Opening…' : 'Start recurring plan'}<ArrowUpRight />
                  </Button>
                )}
                {transactions.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={portal} disabled={portalMutation.isPending}>
                    Billing portal<ArrowUpRight />
                  </Button>
                )}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <Section title="Add prepaid credits" hint={`Checkout opens securely on Stripe. Amounts are in ${currency}.`}>
                {!canManage ? (
                  <p className="text-[13px] text-neutral-sub-content">Only owners and admins can add credits.</p>
                ) : (
                  <Form {...topUpForm}>
                  <form onSubmit={topUpForm.handleSubmit(topUp)}>
                    <FieldGroup>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <FormField
                          control={topUpForm.control} name="amount"
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormLabel>Top-up amount ({currency})</FormLabel>
                              <FormControl>
                                <Input type="number" inputMode="decimal" min="1" step={step} {...field} />
                              </FormControl>
                              <FormDescription>The balance updates after Stripe confirms payment.</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="sm:mt-6.5" disabled={topUpMutation.isPending}>
                          <Plus />{topUpMutation.isPending ? 'Preparing…' : 'Continue to payment'}
                        </Button>
                      </div>
                    </FieldGroup>
                  </form>
                  </Form>
                )}
              </Section>

              <Section title="Automatic top-up" hint="Recharge the balance from a saved card before it runs low.">
                {!canManage ? (
                  <p className="text-[13px] text-neutral-sub-content">Only owners and admins can change automatic payments.</p>
                ) : (
                  <Form {...autoErrorForm}>
                  <form onSubmit={autoErrorForm.handleSubmit(saveAutoTopUp)} className="space-y-4">
                    <div className="flex items-center justify-between gap-3 border-b border-neutral-stroke pb-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Sparkles className="size-4 shrink-0 text-primary-brand" aria-hidden="true" />
                        <div>
                          <p className="text-sm font-medium text-neutral-text">Auto top-up</p>
                          <p className="text-[13px] text-neutral-sub-content">
                            {summary.autoTopUp?.paymentMethodReady ? 'A saved payment method is ready.' : 'Add a card to turn this on.'}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={currentAutoForm.enabled} disabled={!summary.autoTopUp?.paymentMethodReady}
                        onCheckedChange={(v) => changeAutoForm('enabled', v)}
                        aria-label="Enable automatic top-up"
                      />
                      </div>

                    {!stripeReady && (
                      <p className="rounded-lg border border-warning-content/40 bg-warning-bg p-3 text-[13px] text-warning-header">
                        Card setup is unavailable until <code className="rounded bg-warning-bg px-1">VITE_STRIPE_PUBLISHABLE_KEY</code> is configured.
                      </p>
                    )}

                    {summary.autoTopUp?.paymentMethodReady ? (
                      <p className="flex items-center gap-2 text-[13px] font-medium text-success-content">
                        <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />Payment method saved with Stripe
                      </p>
                    ) : !setupSecret ? (
                      <Button variant="outline" size="sm" onClick={beginCardSetup} disabled={!stripeReady || setupMutation.isPending}>
                        {setupMutation.isPending ? 'Preparing…' : 'Set up payment method'}
                      </Button>
                    ) : (
                      <Elements stripe={stripePromise} options={{ clientSecret: setupSecret }}>
                        <CardSetupForm clientSecret={setupSecret} billingEmail={orgQuery.data?.billingEmail} onComplete={cardComplete} />
                      </Elements>
                    )}

                    {setupPending && (
                      <p className="text-[13px] text-neutral-sub-content" role="status">
                        Stripe is confirming the card. This can take a few seconds.
                      </p>
                    )}

                    <FieldGroup>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field data-invalid={Boolean(autoErrorForm.formState.errors.amount)}>
                          <FieldLabel htmlFor="auto-threshold">Below balance ({currency})</FieldLabel>
                          <Input
                            id="auto-threshold" type="number" inputMode="decimal" min="0" step={step}
                            value={currentAutoForm.threshold} onChange={(e) => changeAutoForm('threshold', e.target.value)}
                          />
                        </Field>
                        <FormField
                          control={autoErrorForm.control} name="amount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Recharge amount ({currency})</FormLabel>
                              <FormControl>
                                <Input type="number" inputMode="decimal" min="1" step={step} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </FieldGroup>
                      <div className="flex justify-end border-t border-neutral-stroke pt-3">
                        <Button
                          type="submit" variant="outline" size="sm"
                          disabled={updateAutoMutation.isPending || (currentAutoForm.enabled && !summary.autoTopUp?.paymentMethodReady)}
                        >
                          {updateAutoMutation.isPending ? 'Saving…' : 'Save auto top-up'}
                        </Button>
                      </div>
                    </form>
                    </Form>
                )}
              </Section>
            </div>

            <Section
              title="Recent billing activity"
              hint="Payments, top-ups, and email credit reservations for this organization."
              action={<TableSearch value={txSearch} onChange={setTxSearch} placeholder="Search activity…" label="Search billing activity" />}
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Activity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Reference</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billingQuery.isFetching && !transactions.length ? (
                      <TableLoadingRow colSpan={5} label="Loading billing activity…" />
                    ) : txRows.length === 0 ? (
                      <TableEmptyRow
                        colSpan={5}
                        title={txSearch ? 'No activity matches this search' : 'No billing activity yet'}
                        description={txSearch
                          ? 'Try another type, status, or reference.'
                          : 'Completed top-ups, subscription payments, and email sending charges will appear here.'}
                        actions={!txSearch && (
                          <Button variant="outline" size="sm" onClick={() => billingQuery.refetch()} disabled={billingQuery.isFetching}>
                            <RefreshCw />Refresh activity
                          </Button>
                        )}
                      />
                    ) : (
                      txRows.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>
                            <span className="font-medium text-neutral-text">{titleCase(transaction.type)}</span>
                            {transaction.description && (
                              <span className="mt-0.5 block max-w-64 truncate text-[13px] text-neutral-sub-content">{transaction.description}</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={transaction.status === 'SUCCEEDED' ? 'success' : transaction.status === 'FAILED' ? 'destructive' : 'secondary'}
                            >
                              {titleCase(transaction.status)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium tabular-nums text-neutral-text">
                              {formatCurrency(transaction.amountMinor, transaction.currency || currency)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-[13px] text-neutral-sub-content">{formatDateTime(transaction.createdAt)}</span>
                          </TableCell>
                          <TableCell>
                            <span className="block max-w-40 truncate text-[13px] text-neutral-sub-content">{transaction.paymentReference || transaction.id}</span>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </Section>
          </>
        ) : null}
      </div>
    </div>
  )
}
