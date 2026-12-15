import { useState } from 'react'
import { toast } from 'sonner'
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import OffCanvas from '@/components/custom/OffCanvas'
import { useCreateContact, useUpdateContact } from '@/services/contactService'

export default function AddManuallyContact({
  addManually,
  setAddManually,
  editing,
  onClose,
}) {
  const contact = editing
  const isEdit = Boolean(contact?._id)

  const [form, setForm] = useState({
    name: contact?.name ?? '',
    email: contact?.email ?? '',
    phone: contact?.phone ?? '',
  })

  const createMutation = useCreateContact()
  const updateMutation = useUpdateContact()
  const isPending = createMutation.isPending || updateMutation.isPending

  const closeDrawer = () => {
    if (onClose) onClose()
    else setAddManually(false)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
    }

    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: contact._id, updates: payload })
        toast.success('Contact updated successfully')
      } else {
        await createMutation.mutateAsync(payload)
        toast.success('Contact created successfully')
        setForm({ name: '', email: '', phone: '' })
      }
      closeDrawer()
    } catch (error) {
      const details = error?.response?.data?.details
      const message =
        details?.[0]?.message ||
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong'
      toast.error(message)
    }
  }

  return (
    <OffCanvas
      isOpen={addManually}
      onClose={closeDrawer}
      width="w-full sm:w-[480px]"
      header={
        <h2 className="text-lg font-semibold">
          {isEdit ? 'Update Contact' : 'Add Contact'}
        </h2>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name *</Label>
          <Input
            id="contact-name"
            name="name"
            placeholder="Jane Doe"
            value={form.name}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-email">Email *</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            placeholder="jane@example.com"
            value={form.email}
            onChange={handleChange}
            maxLength={320}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-phone">Phone</Label>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            placeholder="+919876543210"
            value={form.phone}
            onChange={handleChange}
          />
          <p className="text-xs text-muted-foreground">
            Optional. 7 to 15 digits (with optional leading +).
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={closeDrawer} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <LoaderCircle className="mr-2 size-4 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Contact'}
          </Button>
        </div>
      </form>
    </OffCanvas>
  )
}
