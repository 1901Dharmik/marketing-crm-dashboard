import { useState } from 'react'
import { toast } from 'sonner'
import {
  Check,
  Copy,
  FileSpreadsheet,
  Globe,
  Mail,
  Megaphone,
  MessageCircle,
  RefreshCw,
  Send,
  UserPlus,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const CHANNELS = [
  { id: 'manual', title: 'Manual', iconClass: 'icon-[solar--user-plus-bold-duotone] size-3.5' },
  { id: 'import', title: 'Spreadsheet', iconClass: 'icon-[vscode-icons--file-type-excel] size-3.5' },
  { id: 'email', title: 'Email', iconClass: 'icon-[logos--google-gmail] size-3.5' },
  { id: 'form', title: 'Web Form', iconClass: 'icon-[flat-color-icons--globe] size-3.5' },
  { id: 'whatsapp', title: 'WhatsApp', iconClass: 'icon-[logos--whatsapp-icon] size-3.5' },
  { id: 'facebook', title: 'Facebook Ads', iconClass: 'icon-[logos--facebook] size-3.5' },
]

const FB_SAMPLE_LEADS = [
  {
    name: 'Aarav Khanna',
    company: 'Khanna Textiles',
    email: 'aarav@khannatextiles.in',
    phone: '+91 98210 11445',
    status: 'New',
    value: 110000,
    owner: 'Priya Shah',
    source: 'Facebook Ads',
  },
  {
    name: 'Diya Deshmukh',
    company: 'Deshmukh Interiors',
    email: 'diya@deshmukhstudio.co',
    phone: '+91 99100 77882',
    status: 'New',
    value: 75000,
    owner: 'Karan Desai',
    source: 'Facebook Ads',
  },
]

export default function LeadCaptureHubDialog({
  open,
  onClose,
  initialChannel = 'email',
  onOpenManual,
  onOpenImport,
  onCaptureLead,
  onCaptureMany,
}) {
  const [active, setActive] = useState(initialChannel)
  const [copied, setCopied] = useState(false)

  const [emailEnabled, setEmailEnabled] = useState(true)
  const [emailForm, setEmailForm] = useState({
    fromName: 'Siddharth Rao',
    fromEmail: 'siddharth@veritaslabs.io',
    company: 'Veritas Labs',
    subject: 'Interested in enterprise plan pricing',
  })

  const [showCompanyField, setShowCompanyField] = useState(true)
  const [showPhoneField, setShowPhoneField] = useState(true)
  const [webForm, setWebForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
  })

  const [waEnabled, setWaEnabled] = useState(true)
  const [waKeywords, setWaKeywords] = useState('pricing, demo, quote')
  const [waSim, setWaSim] = useState({
    name: 'Tanvi Kulkarni',
    phone: '+91 98450 99112',
    message: 'Hi, can you share pricing for 50 seats?',
  })

  const [fbAutoSync, setFbAutoSync] = useState(true)
  const [fbPage, setFbPage] = useState('Marketing CRM Official')
  const [fbFormName, setFbFormName] = useState('Q4 Product Demo Ad')

  const copyText = (text) => {
    navigator.clipboard?.writeText(text)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 1500)
  }

  const handleSimulateEmail = (e) => {
    e.preventDefault()
    if (!emailForm.fromName.trim() || !emailForm.fromEmail.trim()) {
      toast.error('Sender name and email are required')
      return
    }
    onCaptureLead({
      name: emailForm.fromName.trim(),
      company: emailForm.company.trim() || '—',
      email: emailForm.fromEmail.trim().toLowerCase(),
      phone: '—',
      status: 'New',
      value: 60000,
      owner: 'Priya Shah',
      source: 'Email',
    })
    toast.success('Lead captured from incoming email')
    onClose()
  }

  const handleWebFormSubmit = (e) => {
    e.preventDefault()
    if (!webForm.name.trim() || !webForm.email.trim()) {
      toast.error('Name and email are required')
      return
    }
    onCaptureLead({
      name: webForm.name.trim(),
      company: showCompanyField ? webForm.company.trim() || '—' : '—',
      email: webForm.email.trim().toLowerCase(),
      phone: showPhoneField ? webForm.phone.trim() || '—' : '—',
      status: 'New',
      value: 50000,
      owner: 'Karan Desai',
      source: 'Web Form',
    })
    setWebForm({ name: '', email: '', company: '', phone: '' })
    toast.success('Lead captured from web form')
    onClose()
  }

  const handleSimulateWhatsApp = (e) => {
    e.preventDefault()
    if (!waSim.name.trim() || !waSim.phone.trim()) {
      toast.error('Contact name and WhatsApp number are required')
      return
    }
    const slug = waSim.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')
    onCaptureLead({
      name: waSim.name.trim(),
      company: 'WhatsApp Inquiry',
      email: `${slug}@whatsapp.lead`,
      phone: waSim.phone.trim(),
      status: 'New',
      value: 45000,
      owner: 'Rahul Nair',
      source: 'WhatsApp',
    })
    toast.success('Lead captured from WhatsApp')
    onClose()
  }

  const handleSyncFacebook = () => {
    const { added, skipped } = onCaptureMany(FB_SAMPLE_LEADS, { skipDuplicates: true })
    toast.success(
      added
        ? `Synced ${added} lead(s) from Facebook Lead Ads`
        : `All ${skipped} Facebook lead(s) are already in your list`,
    )
    onClose()
  }

  const embedCode = `<iframe src="https://crm.example.com/forms/lead-capture?company=${showCompanyField}&phone=${showPhoneField}" width="100%" height="460" frameborder="0"></iframe>`

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="w-full p-0 sm:max-w-xl">
        <SheetHeader variant="fixed">
          <SheetTitle>Lead Capture Channels</SheetTitle>
          <SheetDescription>
            Configure a capture channel or test adding a lead directly.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Channel pill switcher */}
          <div className="flex flex-wrap gap-1.5 rounded-lg border bg-muted/30 p-1.5">
            {CHANNELS.map((channel) => {
              const isActive = active === channel.id
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => setActive(channel.id)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:bg-background hover:text-foreground',
                  )}
                >
                  <span className={channel.iconClass} aria-hidden="true" />
                  {channel.title}
                </button>
              )
            })}
          </div>

          {active === 'manual' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserPlus className="size-4 text-primary" />
                  Add a lead yourself
                </CardTitle>
                <CardDescription>
                  Enter a prospect’s name, company, contact details, deal value, and owner.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => {
                    onClose()
                    onOpenManual()
                  }}
                >
                  <UserPlus className="mr-1.5 size-4" />
                  Open Lead Form
                </Button>
              </CardContent>
            </Card>
          )}

          {active === 'import' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileSpreadsheet className="size-4 text-primary" />
                  Import leads from a spreadsheet
                </CardTitle>
                <CardDescription>
                  Upload a CSV or Excel file with your existing leads and skip duplicates automatically.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => {
                    onClose()
                    onOpenImport()
                  }}
                >
                  <FileSpreadsheet className="mr-1.5 size-4" />
                  Upload Spreadsheet
                </Button>
              </CardContent>
            </Card>
          )}

          {active === 'email' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3.5">
                <div>
                  <p className="text-sm font-medium">Auto-create leads from incoming emails</p>
                  <p className="text-xs text-muted-foreground">
                    Forward inquiries to <code className="font-mono">leads@marketing.crm</code>
                  </p>
                </div>
                <Switch checked={emailEnabled} onCheckedChange={setEmailEnabled} />
              </div>

              <form id="sim-email-form" onSubmit={handleSimulateEmail} className="space-y-3 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Simulate Incoming Email</p>
                  <Badge variant="outline">Test</Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="sim-email-name">From Name</Label>
                    <Input
                      id="sim-email-name"
                      value={emailForm.fromName}
                      onChange={(e) => setEmailForm((p) => ({ ...p, fromName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sim-email-addr">From Email</Label>
                    <Input
                      id="sim-email-addr"
                      type="email"
                      value={emailForm.fromEmail}
                      onChange={(e) => setEmailForm((p) => ({ ...p, fromEmail: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="sim-email-company">Company</Label>
                    <Input
                      id="sim-email-company"
                      value={emailForm.company}
                      onChange={(e) => setEmailForm((p) => ({ ...p, company: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sim-email-subject">Subject</Label>
                    <Input
                      id="sim-email-subject"
                      value={emailForm.subject}
                      onChange={(e) => setEmailForm((p) => ({ ...p, subject: e.target.value }))}
                    />
                  </div>
                </div>
              </form>
            </div>
          )}

          {active === 'form' && (
            <div className="space-y-4">
              <div className="space-y-2 rounded-lg border p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Embeddable Web Form</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => copyText(embedCode)}
                  >
                    {copied ? <Check className="mr-1.5 size-3.5" /> : <Copy className="mr-1.5 size-3.5" />}
                    Copy Embed
                  </Button>
                </div>
                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="flex items-center gap-2 text-xs">
                    <Checkbox
                      checked={showCompanyField}
                      onCheckedChange={(c) => setShowCompanyField(Boolean(c))}
                    />
                    Include Company
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <Checkbox
                      checked={showPhoneField}
                      onCheckedChange={(c) => setShowPhoneField(Boolean(c))}
                    />
                    Include Phone
                  </label>
                </div>
              </div>

              <form id="sim-webform" onSubmit={handleWebFormSubmit} className="space-y-3 rounded-lg border bg-muted/15 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Live Form Preview</p>
                  <Badge variant="outline">Interactive</Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    placeholder="Full Name *"
                    value={webForm.name}
                    onChange={(e) => setWebForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                  <Input
                    type="email"
                    placeholder="Work Email *"
                    value={webForm.email}
                    onChange={(e) => setWebForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                  {showCompanyField && (
                    <Input
                      placeholder="Company"
                      value={webForm.company}
                      onChange={(e) => setWebForm((p) => ({ ...p, company: e.target.value }))}
                    />
                  )}
                  {showPhoneField && (
                    <Input
                      placeholder="Phone Number"
                      value={webForm.phone}
                      onChange={(e) => setWebForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  )}
                </div>
              </form>
            </div>
          )}

          {active === 'whatsapp' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3.5">
                <div>
                  <p className="text-sm font-medium">WhatsApp Business Lead Capture</p>
                  <p className="text-xs text-muted-foreground">
                    Trigger on keywords: {waKeywords}
                  </p>
                </div>
                <Switch checked={waEnabled} onCheckedChange={setWaEnabled} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wa-keywords">Trigger Keywords (comma-separated)</Label>
                <Input
                  id="wa-keywords"
                  value={waKeywords}
                  onChange={(e) => setWaKeywords(e.target.value)}
                />
              </div>

              <form id="sim-wa-form" onSubmit={handleSimulateWhatsApp} className="space-y-3 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Simulate Incoming WhatsApp Message</p>
                  <Badge variant="outline">Test</Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    placeholder="Sender Name *"
                    value={waSim.name}
                    onChange={(e) => setWaSim((p) => ({ ...p, name: e.target.value }))}
                  />
                  <Input
                    placeholder="WhatsApp Number *"
                    value={waSim.phone}
                    onChange={(e) => setWaSim((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <Textarea
                  rows={2}
                  value={waSim.message}
                  onChange={(e) => setWaSim((p) => ({ ...p, message: e.target.value }))}
                />
              </form>
            </div>
          )}

          {active === 'facebook' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3.5">
                <div>
                  <p className="text-sm font-medium">Auto-sync Facebook Lead Ads</p>
                  <p className="text-xs text-muted-foreground">
                    Pull new ad form submissions every 15 minutes
                  </p>
                </div>
                <Switch checked={fbAutoSync} onCheckedChange={setFbAutoSync} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="fb-page">Connected Facebook Page</Label>
                  <Input
                    id="fb-page"
                    value={fbPage}
                    onChange={(e) => setFbPage(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fb-form">Lead Ad Form</Label>
                  <Input
                    id="fb-form"
                    value={fbFormName}
                    onChange={(e) => setFbFormName(e.target.value)}
                  />
                </div>
              </div>

              <div className="rounded-lg border bg-muted/20 p-4">
                <p className="text-sm font-medium">
                  Ready to sync {FB_SAMPLE_LEADS.length} sample ad leads
                </p>
                <p className="text-xs text-muted-foreground">
                  Source will be tagged as <code className="font-mono">Facebook Ads</code>.
                </p>
              </div>
            </div>
          )}
        </div>

        <SheetFooter variant="fixed" className="flex-row justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          {active === 'email' && (
            <Button type="submit" form="sim-email-form" disabled={!emailEnabled}>
              <Send className="mr-1.5 size-4" />
              Capture from Email
            </Button>
          )}
          {active === 'form' && (
            <Button type="submit" form="sim-webform">
              Submit Test Form
            </Button>
          )}
          {active === 'whatsapp' && (
            <Button type="submit" form="sim-wa-form" disabled={!waEnabled}>
              <MessageCircle className="mr-1.5 size-4" />
              Capture from WhatsApp
            </Button>
          )}
          {active === 'facebook' && (
            <Button type="button" onClick={handleSyncFacebook}>
              <RefreshCw className="mr-1.5 size-4" />
              Sync Now
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
