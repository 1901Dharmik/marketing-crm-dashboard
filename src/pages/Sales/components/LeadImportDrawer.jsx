import { useState } from 'react'
import * as XLSX from 'xlsx'
import { toast } from 'sonner'
import { Download, FileSpreadsheet, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import OffCanvas from '@/components/custom/OffCanvas'

const normalize = (key) => String(key ?? '').trim().toLowerCase()

const parseRows = (rows) =>
  rows
    .map((raw) => {
      const row = Object.fromEntries(
        Object.entries(raw).map(([k, v]) => [normalize(k), v]),
      )
      const name = String(row.name ?? row['full name'] ?? row.lead ?? '').trim()
      const email = String(row.email ?? row.email_id ?? '').trim().toLowerCase()
      const company = String(row.company ?? row.organization ?? '').trim() || '—'
      const phone = String(row.phone ?? row.phone_number ?? '').trim() || '—'
      const status = ['New', 'Contacted', 'Qualified', 'Lost'].includes(row.status)
        ? row.status
        : 'New'
      const value = Number(row.value ?? row['deal value'] ?? 0) || 0
      const owner = String(row.owner ?? '').trim() || 'Priya Shah'
      const source = String(row.source ?? '').trim() || 'Spreadsheet Import'
      return { name, company, email, phone, status, value, owner, source }
    })
    .filter((item) => item.name && item.email)

const downloadSample = () => {
  const sheet = XLSX.utils.json_to_sheet([
    {
      name: 'Kabir Malhotra',
      company: 'Apex Cloud',
      email: 'kabir@apexcloud.io',
      phone: '+91 98100 22334',
      status: 'New',
      value: 95000,
      owner: 'Priya Shah',
      source: 'Spreadsheet Import',
    },
    {
      name: 'Neha Kapoor',
      company: 'BrightWave Media',
      email: 'neha@brightwave.in',
      phone: '+91 98220 55667',
      status: 'Contacted',
      value: 140000,
      owner: 'Karan Desai',
      source: 'Spreadsheet Import',
    },
  ])
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Leads')
  XLSX.writeFile(book, 'leads-sample.xlsx')
}

export default function LeadImportDrawer({ open, onClose, onImport }) {
  const [parsedLeads, setParsedLeads] = useState([])
  const [fileName, setFileName] = useState('')
  const [skipDuplicates, setSkipDuplicates] = useState(true)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
      const leads = parseRows(rows)

      if (!leads.length) {
        toast.error('No valid leads found. Ensure "name" and "email" columns exist.')
        setParsedLeads([])
        setFileName('')
        return
      }

      setParsedLeads(leads)
      setFileName(file.name)
    } catch {
      toast.error('Could not parse the selected spreadsheet')
    }
  }

  const handleConfirm = () => {
    if (!parsedLeads.length) return
    const { added, skipped } = onImport(parsedLeads, { skipDuplicates })
    toast.success(
      skipped
        ? `${added} lead(s) imported, ${skipped} duplicate(s) skipped`
        : `${added} lead(s) imported successfully`,
    )
    setParsedLeads([])
    setFileName('')
    onClose()
  }

  return (
    <OffCanvas
      isOpen={open}
      onClose={onClose}
      width="w-full sm:w-[520px]"
      header={<h2 className="text-lg font-semibold">Import Leads from Spreadsheet</h2>}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-lg border border-dashed p-4">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <FileSpreadsheet className="size-4 text-primary" />
              Download sample template
            </p>
            <p className="text-xs text-muted-foreground">
              Required: <code className="font-mono">name</code>,{' '}
              <code className="font-mono">email</code>. Optional:{' '}
              <code className="font-mono">company</code>,{' '}
              <code className="font-mono">phone</code>,{' '}
              <code className="font-mono">value</code>.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={downloadSample}>
            <Download className="mr-1.5 size-4" />
            Sample
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="leads-import-file">Select CSV or Excel file</Label>
          <Input
            id="leads-import-file"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFile}
          />
          {fileName && (
            <p className="text-xs text-muted-foreground">
              Loaded <span className="font-medium text-foreground">{fileName}</span> —{' '}
              {parsedLeads.length.toLocaleString()} lead(s) ready to import.
            </p>
          )}
        </div>

        {parsedLeads.length > 0 && (
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Preview (first {Math.min(3, parsedLeads.length)} rows)
            </p>
            <div className="space-y-1.5 text-xs">
              {parsedLeads.slice(0, 3).map((lead, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <span className="font-medium truncate">{lead.name}</span>
                  <span className="text-muted-foreground truncate">{lead.email}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Checkbox
            id="leads-skip-dups"
            checked={skipDuplicates}
            onCheckedChange={(checked) => setSkipDuplicates(Boolean(checked))}
          />
          <Label htmlFor="leads-skip-dups" className="text-sm font-normal">
            Skip duplicate email addresses
          </Label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={!parsedLeads.length}>
            <Upload className="mr-1.5 size-4" />
            Import {parsedLeads.length ? `(${parsedLeads.length})` : ''}
          </Button>
        </div>
      </div>
    </OffCanvas>
  )
}
