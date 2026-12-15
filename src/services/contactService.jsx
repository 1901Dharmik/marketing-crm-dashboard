import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/utils/token'

const unwrap = (body) => body?.data ?? body ?? {}

export async function getContacts(params = {}) {
  const response = await api.get('/contacts', { params })
  const payload = unwrap(response.data)
  const contacts = payload.contacts
  if (!Array.isArray(contacts)) {
    throw new Error('The contacts API returned an invalid list response.')
  }
  return { contacts, pagination: payload.pagination ?? {} }
}

export const useGetContacts = (params = {}, options = {}) =>
  useQuery({
    queryKey: ['contacts', params],
    queryFn: () => getContacts(params),
    placeholderData: (prev) => prev,
    ...options,
  })

export async function getContact(id) {
  const response = await api.get(`/contacts/${id}`)
  return unwrap(response.data)
}

export const useGetContact = (id, options = {}) =>
  useQuery({
    queryKey: ['contacts', 'one', id],
    queryFn: () => getContact(id),
    enabled: Boolean(id),
    ...options,
  })

export async function createContact(contact) {
  const response = await api.post('/contacts', contact)
  return response.data
}

export const useCreateContact = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createContact,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export const IMPORT_BATCH_SIZE = 500

export async function bulkUploadContacts({
  contacts,
  batchSize = IMPORT_BATCH_SIZE,
  skipDuplicates = true,
}) {
  if (!Array.isArray(contacts) || contacts.length === 0) {
    throw new Error('No contacts to upload.')
  }

  // Chunk requests to 1000 max per HTTP call to stay under the 2MB JSON body limit.
  const requestLimit = Math.min(Math.max(batchSize, 1), 1000)
  const totals = {
    totalSubmitted: 0,
    batchesProcessed: 0,
    inserted: 0,
    skippedDuplicates: 0,
  }

  for (let i = 0; i < contacts.length; i += requestLimit) {
    const chunk = contacts.slice(i, i + requestLimit)
    const response = await api.post('/contacts/bulk-upload', {
      contacts: chunk,
      batchSize,
      skipDuplicates,
    })
    const data = unwrap(response.data)
    totals.totalSubmitted += data.totalSubmitted ?? chunk.length
    totals.batchesProcessed += data.batchesProcessed ?? 1
    totals.inserted += data.inserted ?? 0
    totals.skippedDuplicates += data.skippedDuplicates ?? 0
  }

  return {
    status: 'success',
    message: `${totals.inserted} contact(s) uploaded successfully`,
    data: totals,
  }
}

export const useBulkUploadContacts = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: bulkUploadContacts,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export async function updateContact(id, updates) {
  const response = await api.patch(`/contacts/${id}`, updates)
  return response.data
}

export const useUpdateContact = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }) => updateContact(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export async function deleteContact(id) {
  const response = await api.delete(`/contacts/${id}`)
  return response.data
}

export const useDeleteContact = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteContact,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export async function bulkDeleteContacts(ids) {
  const response = await api.delete('/contacts/bulk-delete', { data: { ids } })
  return response.data
}

export const useBulkDeleteContacts = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: bulkDeleteContacts,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export async function fetchAllContacts(params = {}) {
  const limit = 100
  const first = await getContacts({ ...params, page: 1, limit })
  const contacts = [...first.contacts]
  const totalPages = Math.max(1, Number(first.pagination.totalPages) || 1)

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await getContacts({ ...params, page, limit })
    contacts.push(...next.contacts)
  }
  return contacts
}
