import { ArrowLeft, Globe2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useCreateDomain } from '@/services/domainService'
import { InfoCard, PageHeading } from './domain-ui'
import { errorMessage } from './domain-utils'

const validDomain = (domain) => domain.length <= 253 && domain.split('.').length >= 2 && domain.split('.').every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))

export default function AddDomain() {
  const [domainInput, setDomainInput] = useState('')
  const [validationError, setValidationError] = useState('')
  const navigate = useNavigate()
  const createMutation = useCreateDomain()

  const submit = async (event) => {
    event.preventDefault()
    const domain = domainInput.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (!validDomain(domain)) {
      setValidationError('Enter a valid domain, such as example.com. Do not include a URL path or email address.')
      return
    }
    setValidationError('')
    try {
      const created = await createMutation.mutateAsync(domain)
      toast.success('Domain identity created. Add the DNS records to continue.')
      navigate(`/marketing/settings/domains/${created.id}`, { state: { newlyCreated: true } })
    } catch (error) {
      setValidationError(errorMessage(error, 'Could not create this domain.'))
    }
  }

    const addAction = <Button variant='secondary' onClick={() => navigate('/marketing/settings/domains')}><ArrowLeft className="size-4" />Back to Domains</Button>

  return (
    <div className="p-3">
      {/* <Link to="/marketing/settings/domains" className="text-paragraph mb-3 inline-flex items-center gap-1.5 text-neutral-sub-content hover:text-neutral-text"><ArrowLeft className="size-4" />Sending domains</Link> */}
      <PageHeading
        // eyebrow="Sending domains"
        title="Add a domain"
        description="Create an SES identity for a domain your organization controls, then publish the DNS records it returns."
         action={addAction}
      />

      <div className="space-y-4">
        <Card>
          <CardHeader className="border-b bg-primary-light">
            <CardTitle>Domain identity</CardTitle>
            <CardDescription>Use a domain or subdomain you can edit in your DNS provider.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-5">
              <Field data-invalid={Boolean(validationError)}>
                <FieldLabel htmlFor="sending-domain">Domain name</FieldLabel>
                <div className="relative">
                  <Globe2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-sub-content" aria-hidden="true" />
                  <Input
                    id="sending-domain" autoComplete="url" placeholder="mail.example.com"
                    value={domainInput} onChange={(event) => setDomainInput(event.target.value)}
                    className="pl-9" aria-invalid={Boolean(validationError)}
                    aria-describedby={validationError ? 'sending-domain-error' : 'sending-domain-hint'}
                  />
                </div>
                <FieldDescription id="sending-domain-hint">Enter just the hostname, such as <code className="font-mono">example.com</code>. The DNS records can be added wherever its nameservers are managed.</FieldDescription>
                {validationError && <FieldError id="sending-domain-error">{validationError}</FieldError>}
              </Field>
              <div className="flex flex-col-reverse gap-2 border-t border-neutral-stroke pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => navigate('/marketing/settings/domains')}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || !domainInput.trim()}>{createMutation.isPending ? 'Creating…' : 'Create domain identity'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2">
          <InfoCard layout="panel" title="What happens next" description="SES creates a pending identity and provides DKIM, MAIL FROM, and recommended DMARC records. Add the required records, allow DNS to propagate, then return here to verify." icon={ShieldCheck} />
          <InfoCard layout="panel" title="One domain per sender" description="Verify each domain you send from, or add the specific subdomain a campaign uses. A verified parent domain does not cover its subdomains." icon={Globe2} />
        </div>
      </div>
    </div>
  )
}
