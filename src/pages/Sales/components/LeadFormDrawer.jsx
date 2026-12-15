import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import OffCanvas from '@/components/custom/OffCanvas'

const STATUSES = ['New', 'Contacted', 'Qualified', 'Lost']
const SOURCES = [
  'Manual',
  'Website',
  'Email',
  'Web Form',
  'WhatsApp',
  'Facebook Ads',
  'Referral',
  'LinkedIn',
  'Cold call',
]

export default function LeadFormDrawer({ open, onClose, editing, onSave }) {
  const isEdit = Boolean(editing?.id)

  const [form, setForm] = useState({
    name: editing?.name ?? '',
    company: editing?.company ?? '',
    email: editing?.email ?? '',
    phone: editing?.phone ?? '',
    status: editing?.status ?? 'New',
    value: editing?.value !== undefined ? String(editing.value) : '',
    owner: editing?.owner ?? 'Priya Shah',
    source: editing?.source ?? 'Manual',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required')
      return
    }

    onSave({
      ...(editing ?? {}),
      name: form.name.trim(),
      company: form.company.trim() || '—',
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim() || '—',
      status: form.status,
      value: Number(form.value) || 0,
      owner: form.owner.trim() || 'Unassigned',
      source: form.source,
    })

    toast.success(isEdit ? 'Lead updated' : 'Lead added')
    onClose()
  }

  return (
    <OffCanvas
      isOpen={open}
      onClose={onClose}
      width="w-full sm:w-[500px]"
      header={
        <h2 className="text-lg font-semibold">
          {isEdit ? 'Update Lead' : 'Add Lead'}
        </h2>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lead-name">Full Name *</Label>
            <Input
              id="lead-name"
              name="name"
              placeholder="Rohan Mehta"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lead-company">Company</Label>
            <Input
              id="lead-company"
              name="company"
              placeholder="Nexa Retail"
              value={form.company}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lead-email">Email *</Label>
            <Input
              id="lead-email"
              name="email"
              type="email"
              placeholder="rohan@nexaretail.in"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lead-phone">Phone</Label>
            <Input
              id="lead-phone"
              name="phone"
              type="tel"
              placeholder="+91 98200 11223"
              value={form.phone}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={form.status}
              onValueChange={(value) => setForm((prev) => ({ ...prev, status: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Source</Label>
            <Select
              value={form.source}
              onValueChange={(value) => setForm((prev) => ({ ...prev, source: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SOURCES.map((source) => (
                  <SelectItem key={source} value={source}>
                    {source}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lead-value">Deal Value (INR)</Label>
            <Input
              id="lead-value"
              name="value"
              type="number"
              min="0"
              placeholder="125000"
              value={form.value}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lead-owner">Owner</Label>
            <Input
              id="lead-owner"
              name="owner"
              placeholder="Priya Shah"
              value={form.owner}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? 'Save Changes' : 'Create Lead'}</Button>
        </div>
      </form>
    </OffCanvas>
  )
}
