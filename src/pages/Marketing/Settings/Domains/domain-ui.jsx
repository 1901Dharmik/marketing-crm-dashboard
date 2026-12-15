import { Check, Circle, Clock3, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function DomainStatus({ status }) {
  const normalized = String(status || 'PROVISIONING').toUpperCase()
  const config = {
    VERIFIED: { label: 'Verified', variant: 'success', Icon: Check },
    FAILED: { label: 'Needs attention', variant: 'destructive', Icon: XCircle },
    PENDING_DNS: { label: 'DNS pending', variant: 'warning', Icon: Clock3 },
    PROVISIONING: { label: 'Setting up', variant: 'secondary', Icon: Circle },
  }[normalized] || { label: normalized.replaceAll('_', ' '), variant: 'secondary', Icon: Circle }
  const { Icon } = config
  return <Badge variant={config.variant} className="gap-1.5 px-2.5 py-1"><Icon aria-hidden="true" />{config.label}</Badge>
}

// step index each status is currently ON (0-based)
const STATUS_STEP = { PROVISIONING: 0, PENDING_DNS: 1, FAILED: 2, VERIFIED: 3 }
const steps = ['Add domain', 'Add DNS records', 'Verify', 'Send']

export function DomainProgress({ status }) {
  const normalized = String(status || '').toUpperCase()
  // currentStep = the step the user is actively on right now
  const currentStep = STATUS_STEP[normalized] ?? 1
  // all steps before currentStep are complete; for VERIFIED all 4 are complete
  const allDone = normalized === 'VERIFIED'

  return (
    <ol aria-label="Domain setup progress" className="flex items-start gap-0">
      {steps.map((step, index) => {
        const complete = allDone || index < currentStep
        const current = !allDone && index === currentStep
        const failed = normalized === 'FAILED' && index === currentStep
        const isLast = index === steps.length - 1

        return (
          <li key={step} className="flex flex-1 items-start">
            <div className="flex flex-col items-center">
              {/* circle */}
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors
                ${ failed ? 'border-error-content bg-error-bg text-error-content'
                  : complete ? 'border-success-header bg-success-header text-white'
                  : current ? 'border-primary-brand bg-primary-light text-primary-brand'
                  : 'border-neutral-stroke bg-neutral-background text-neutral-sub-content'}`}>
                {complete && !failed ? <Check className="size-3.5" /> : <span>{index + 1}</span>}
              </span>
              {/* label */}
              <span className={`mt-1.5 text-center text-[11px] font-medium leading-tight
                ${ failed ? 'text-error-content'
                  : complete ? 'text-success-header'
                  : current ? 'text-primary-brand'
                  : 'text-neutral-sub-content'}`}>
                {step}
              </span>
            </div>
            {/* connector line between steps */}
            {!isLast && (
              <div className={`mt-4 h-0.5 flex-1 transition-colors ${ complete ? 'bg-success-header' : 'bg-neutral-stroke'}`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">{eyebrow}</p>}
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
  )
}

export function StatePanel({ title, children, action, tone = 'default' }) {
  const colors = tone === 'error' ? 'border-red-200 bg-red-50/70' : tone === 'success' ? 'border-emerald-200 bg-emerald-50/70' : 'border-border bg-white'
  return <section className={`rounded-xl border p-5 ${colors}`}><h3 className="font-medium text-foreground">{title}</h3><div className="mt-1 text-sm text-neutral-700">{children}</div>{action && <div className="mt-4">{action}</div>}</section>
}

export function StatusNotice({ title, children }) {
  return (
    <div className="rounded-lg border border-neutral-stroke bg-neutral-background px-4 py-3">
      {title && <p className="text-h4 text-neutral-text">{title}</p>}
      <p className="text-paragraph text-neutral-sub-content">{children}</p>
    </div>
  )
}

export function InfoCard({ title, description, icon: Icon, layout = 'panel' }) {
  return (
    <div className="rounded-lg border border-neutral-stroke bg-neutral-white p-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary-brand">
            <Icon className="size-4" />
          </span>
        )}
        <div>
          <p className="text-h4 text-neutral-text">{title}</p>
          {description && <p className="mt-0.5 text-paragraph text-neutral-sub-content">{description}</p>}
        </div>
      </div>
    </div>
  )
}
