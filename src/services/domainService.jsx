import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/utils/token'

const unwrap = (response) => response.data?.data ?? response.data

export async function getDomains() {
  const response = await api.get('/domains')
  const domains = unwrap(response)
  if (!Array.isArray(domains)) throw new Error('The domains API returned an invalid response.')
  return domains
}

export async function getDomain(domainId) {
  const response = await api.get(`/domains/${domainId}`)
  return unwrap(response)
}

export async function createDomain(domain) {
  const response = await api.post('/domains', { domain })
  return unwrap(response)
}

export async function verifyDomain(domainId) {
  const response = await api.post(`/domains/${domainId}/verify`)
  return unwrap(response)
}

export async function removeDomain(domainId) {
  const response = await api.delete(`/domains/${domainId}`)
  return unwrap(response)
}

export async function sendTestEmail(payload) {
  const response = await api.post('/emails/send', payload)
  return unwrap(response)
}

export const useDomains = (options = {}) =>
  useQuery({ queryKey: ['domains'], queryFn: getDomains, ...options })

export const useDomain = (domainId, options = {}) =>
  useQuery({
    queryKey: ['domains', domainId],
    queryFn: () => getDomain(domainId),
    enabled: Boolean(domainId),
    ...options,
  })

export const useCreateDomain = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createDomain,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['domains'] }),
  })
}

export const useVerifyDomain = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: verifyDomain,
    onSuccess: (domain) => {
      queryClient.setQueryData(['domains', domain.id], domain)
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

export const useRemoveDomain = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: removeDomain,
    onSuccess: (_result, domainId) => {
      queryClient.removeQueries({ queryKey: ['domains', domainId] })
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

export const useSendTestEmail = () => useMutation({ mutationFn: sendTestEmail })
