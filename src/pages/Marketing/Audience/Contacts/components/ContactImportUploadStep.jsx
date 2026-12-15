import { useState } from 'react'
import * as XLSX from 'xlsx'
import { toast } from 'sonner'
import { Download, LoaderCircle, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import OffCanvas from '@/components/custom/OffCanvas'
import { useBulkUploadContacts } from '@/services/contactService'

const normalizeHeader = (key) => String(key ?? '').trim().toLowerCase()

const parseSheetRows = (rows) =>
  rows
    .map((raw) => {
      const normalized = Object.fromEntries(
        Object.entries(raw).map(([k, v]) => [normalizeHeader(k), v]),
      )
      const name = String(normalized.name ?? normalized['full name'] ?? '').trim()
      const email = String(normalized.email ?? normalized.email_id ?? '').trim().toLowerCase()
      const phone = String(normalized.phone ?? normalized.phone_number ?? '').trim()
      return { name, email, phone }
    })
    .filter((row) => row.name && row.email)

const downloadSample = () => {
  const sheet = XLSX.utils.json_to_sheet([
    { name: 'Jane Doe', email: 'jane@example.com', phone: '+919876543210' },
    { name: 'John Smith', email: 'john@example.com', phone: '9876543211' },
  ])
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Contacts')
  XLSX.writeFile(book, 'contacts-sample.xlsx')
}

export default function ContactImportUploadStep({ fileUpload, setFileUpload }) {
  const [contacts, setContacts] = useState([])
  const [fileName, setFileName] = useState('')
  const [skipDuplicates, setSkipDuplicates] = useState(true)

  const bulkUpload = useBulkUploadContacts()

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'array' })
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' })
      const parsed = parseSheetRows(rows)

      if (!parsed.length) {
        toast.error('No valid contacts found. Ensure "name" and "email" columns exist.')
        setContacts([])
        setFileName('')
        return
      }

      setContacts(parsed)
      setFileName(file.name)
    } catch {
      toast.error('Could not read the selected file')
    }
  }

  const handleUpload = async () => {
    if (!contacts.length) return
    try {
      const res = await bulkUpload.mutateAsync({
        contacts,
        batchSize: 500,
        skipDuplicates,
      })
      const { inserted = 0, skippedDuplicates: skipped = 0 } = res?.data ?? {}
      toast.success(
        skipped
          ? `${inserted} contact(s) uploaded, ${skipped} duplicate(s) skipped`
          : `${inserted} contact(s) uploaded successfully`,
      )
      setContacts([])
      setFileName('')
      setFileUpload(false)
    } catch (error) {
      const message =
        error?.response?.data?.details?.[0]?.message ||
        error?.response?.data?.message ||
        error?.message ||
        'Bulk upload failed'
      toast.error(message)
    }
  }

  return (
    <OffCanvas
      isOpen={fileUpload}
      onClose={() => setFileUpload(false)}
      width="w-full sm:w-[520px]"
      header={<h2 className="text-lg font-semibold">Bulk Upload Contacts</h2>}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-lg border border-dashed p-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Download sample template</p>
            <p className="text-xs text-muted-foreground">
              Required columns: <code className="font-mono">name</code>,{' '}
              <code className="font-mono">email</code>. Optional:{' '}
              <code className="font-mono">phone</code>.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={downloadSample}>
            <Download className="mr-1.5 size-4" />
            Sample
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contacts-file">Select CSV or Excel file</Label>
          <Input
            id="contacts-file"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
          />
          {fileName && (
            <p className="text-xs text-muted-foreground">
              Loaded <span className="font-medium text-foreground">{fileName}</span> —{' '}
              {contacts.length.toLocaleString()} valid contact(s) ready to upload.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="skip-duplicates"
            checked={skipDuplicates}
            onCheckedChange={(checked) => setSkipDuplicates(Boolean(checked))}
          />
          <Label htmlFor="skip-duplicates" className="text-sm font-normal">
            Skip duplicate emails automatically
          </Label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setFileUpload(false)}
            disabled={bulkUpload.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleUpload}
            disabled={!contacts.length || bulkUpload.isPending}
          >
            {bulkUpload.isPending ? (
              <LoaderCircle className="mr-2 size-4 animate-spin" />
            ) : (
              <Upload className="mr-2 size-4" />
            )}
            Upload {contacts.length ? `(${contacts.length})` : ''}
          </Button>
        </div>
      </div>
    </OffCanvas>
  )
}
