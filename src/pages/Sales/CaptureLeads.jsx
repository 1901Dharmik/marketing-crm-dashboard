import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import LeadFormDrawer from './components/LeadFormDrawer'
import LeadImportDrawer from './components/LeadImportDrawer'
import LeadCaptureHubDialog from './components/LeadCaptureHubDialog'
import { appendLead, appendManyLeads } from './leadStorage'

const ACTION_CARDS = [
  {
    id: 'manual',
    type: 'manual',
    iconClass: 'icon-[solar--user-plus-bold-duotone] text-primary size-6',
    iconBg: 'bg-primary/10',
    title: 'Add a lead yourself',
    description:
      'Quickly add a single lead by entering their contact details, company, deal value, and pipeline owner.',
  },
  {
    id: 'import',
    type: 'import',
    iconClass: 'icon-[vscode-icons--file-type-excel] size-6',
    iconBg: 'bg-emerald-50',
    title: 'Import leads from a spreadsheet',
    description:
      'Import multiple leads at once using a CSV or Excel file. Download the sample template for a smooth upload.',
  },
  {
    id: 'email',
    type: 'hub',
    iconClass: 'icon-[logos--google-gmail] size-6',
    iconBg: 'bg-red-50',
    title: 'Create leads from incoming emails',
    description:
      'Forward prospect inquiries to your CRM inbox and automatically turn incoming emails into new leads.',
  },
  {
    id: 'form',
    type: 'hub',
    iconClass: 'icon-[flat-color-icons--globe] size-6',
    iconBg: 'bg-sky-50',
    title: 'Collect leads with a web form',
    description:
      'Customize an embeddable lead capture form for your website and test live submissions directly.',
  },
  {
    id: 'whatsapp',
    type: 'hub',
    iconClass: 'icon-[logos--whatsapp-icon] size-6',
    iconBg: 'bg-green-50',
    title: 'Get leads from WhatsApp',
    description:
      'Capture leads automatically from incoming WhatsApp Business conversations matching your trigger keywords.',
  },
  {
    id: 'facebook',
    type: 'hub',
    iconClass: 'icon-[logos--facebook] size-6',
    iconBg: 'bg-blue-50',
    title: 'Sync leads from Facebook Lead Ads',
    description:
      'Connect your Facebook Page and Lead Ad forms to sync ad submissions straight into your sales pipeline.',
  },
]

const HERO_LOGOS = [
  { label: 'Gmail / Email', iconClass: 'icon-[logos--google-gmail] size-7' },
  { label: 'WhatsApp', iconClass: 'icon-[logos--whatsapp-icon] size-7' },
  { label: 'Facebook Ads', iconClass: 'icon-[logos--facebook] size-7' },
  { label: 'Excel / CSV', iconClass: 'icon-[vscode-icons--file-type-excel] size-7' },
  { label: 'Web Forms', iconClass: 'icon-[flat-color-icons--globe] size-7' },
]

export default function CaptureLeads() {
  const navigate = useNavigate()
  const [manualOpen, setManualOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [captureHub, setCaptureHub] = useState({ open: false, channel: 'email' })

  const handleCardClick = (card) => {
    if (card.type === 'manual') setManualOpen(true)
    else if (card.type === 'import') setImportOpen(true)
    else setCaptureHub({ open: true, channel: card.id })
  }

  return (
    <section className="space-y-8 p-4">
      {/* Clean Hero Banner with Official Channel Logos */}
      <div className="relative overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-r from-[#EEF5FF] via-[#F5F9FF] to-[#DCEBFF] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2.5">
            <Badge variant="outline" className="border-primary/25 bg-white/80 text-primary">
              Multi-Channel Lead Capture
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Capture every lead in one pipeline
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Bring prospects in manually, upload spreadsheets, or connect incoming emails,
              web forms, WhatsApp, and Facebook Lead Ads with automatic deduplication.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {HERO_LOGOS.map((item) => (
              <div
                key={item.label}
                title={item.label}
                className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/80 bg-white/95 shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <span className={item.iconClass} aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Capture Methods Grid */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold">
            How would you like to capture leads?
          </h3>
          <Button
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10"
            onClick={() => navigate('/sales/leads')}
          >
            View All Leads
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ACTION_CARDS.map((card) => (
            <Card
              key={card.id}
              className="group cursor-pointer p-4 transition-colors hover:!border-primary"
              onClick={() => handleCardClick(card)}
            >
              <CardContent className="flex items-start gap-4 p-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <span className={card.iconClass} aria-hidden="true" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-base font-semibold text-foreground">
                      {card.title}
                    </h4>
                    <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <LeadFormDrawer
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onSave={appendLead}
      />

      <LeadImportDrawer
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={appendManyLeads}
      />

      <LeadCaptureHubDialog
        key={captureHub.channel}
        open={captureHub.open}
        onClose={() => setCaptureHub((prev) => ({ ...prev, open: false }))}
        initialChannel={captureHub.channel}
        onOpenManual={() => setManualOpen(true)}
        onOpenImport={() => setImportOpen(true)}
        onCaptureLead={appendLead}
        onCaptureMany={appendManyLeads}
      />
    </section>
  )
}
