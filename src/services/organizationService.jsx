import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/utils/token'

const unwrap = (response) => response.data?.data ?? response.data
const report = (scope, error) => {
  if (import.meta.env.DEV) console.error(`[crm:${scope}] API request failed`, { status: error?.response?.status, code: error?.code })
}
const invalidateWorkspace = (client) => Promise.all([
  client.invalidateQueries({ queryKey: ['organizations'] }),
  client.invalidateQueries({ queryKey: ['organization'] }),
  client.invalidateQueries({ queryKey: ['organization-members'] }),
  client.invalidateQueries({ queryKey: ['accounts'] }),
  client.invalidateQueries({ queryKey: ['sessions'] }),
  client.invalidateQueries({ queryKey: ['billing'] }),
])

export const organizationKeys = {
  list: ['organizations'],
  current: ['organization', 'current'],
  members: ['organization-members'],
  accounts: ['accounts'],
  sessions: ['sessions'],
  billing: ['billing'],
}

export async function getOrganizations() {
  const result = (await api.get('/organizations')).data
  if (!Array.isArray(result?.data)) throw new Error('Organizations response was not valid.')
  return result
}
export async function getCurrentOrganization() { return unwrap(await api.get('/organizations/current')) }
export async function createOrganization(payload) { return unwrap(await api.post('/organizations', payload)) }
export async function updateOrganization(payload) { return unwrap(await api.patch('/organizations/current', payload)) }
export async function switchOrganization(organizationId) { return unwrap(await api.post(`/organizations/${organizationId}/switch`)) }
export async function getOrganizationMembers() { return unwrap(await api.get('/organizations/current/members')) }
export async function inviteOrganizationMember(payload) { return unwrap(await api.post('/organizations/current/invitations', payload)) }
export async function changeOrganizationMemberRole({ userId, role }) { return unwrap(await api.patch(`/organizations/current/members/${userId}/role`, { role })) }
export async function removeOrganizationMember(userId) { return unwrap(await api.delete(`/organizations/current/members/${userId}`)) }
export async function revokeOrganizationInvite(inviteId) { return unwrap(await api.delete(`/organizations/current/invitations/${inviteId}`)) }
export async function transferOrganizationOwnership(userId) { return unwrap(await api.post('/organizations/current/transfer-ownership', { userId })) }
export async function acceptOrganizationInvite(token) { return unwrap(await api.post('/organizations/accept-invitation', { token })) }
export async function getLinkedAccounts() { return unwrap(await api.get('/account/accounts')) }
export async function linkGoogleAccount(idToken) { return unwrap(await api.post('/account/accounts/google', { idToken })) }
export async function unlinkAccount(accountId) { return unwrap(await api.delete(`/account/accounts/${accountId}`)) }
export async function getSessions() { return unwrap(await api.get('/account/sessions')) }
export async function revokeSession(sessionId) { return unwrap(await api.delete(`/account/sessions/${sessionId}`)) }
export async function revokeOtherSessions() { return unwrap(await api.delete('/account/sessions/others')) }
export async function revokeAllSessions() { return unwrap(await api.delete('/account/sessions/all')) }
export async function getBilling() { return unwrap(await api.get('/billing')) }
export async function createTopUpCheckout({ amountMinor, idempotencyKey }) {
  return unwrap(await api.post('/billing/top-ups/checkout', { amountMinor }, { headers: { 'Idempotency-Key': idempotencyKey } }))
}
export async function createSubscriptionCheckout() { return unwrap(await api.post('/billing/subscriptions/checkout')) }
export async function createBillingPortal() { return unwrap(await api.post('/billing/portal')) }
export async function createAutoTopUpSetupIntent() { return unwrap(await api.post('/billing/auto-top-up/setup-intent')) }
export async function updateAutoTopUp(payload) { return unwrap(await api.patch('/billing/auto-top-up', payload)) }

export function useOrganizations(options = {}) { return useQuery({ queryKey: organizationKeys.list, queryFn: getOrganizations, ...options }) }
export function useCurrentOrganization(options = {}) { return useQuery({ queryKey: organizationKeys.current, queryFn: getCurrentOrganization, ...options }) }
export function useOrganizationMembers(options = {}) { return useQuery({ queryKey: organizationKeys.members, queryFn: getOrganizationMembers, ...options }) }
export function useLinkedAccounts(options = {}) { return useQuery({ queryKey: organizationKeys.accounts, queryFn: getLinkedAccounts, ...options }) }
export function useSessions(options = {}) { return useQuery({ queryKey: organizationKeys.sessions, queryFn: getSessions, ...options }) }
export function useBilling(options = {}) { return useQuery({ queryKey: organizationKeys.billing, queryFn: getBilling, ...options }) }

function useWorkspaceMutation(fn, scope, { invalidate = true } = {}) {
  const client = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => invalidate && invalidateWorkspace(client), onError: (error) => report(scope, error) })
}
export const useCreateOrganization = () => useWorkspaceMutation(createOrganization, 'create-organization')
export const useUpdateOrganization = () => useWorkspaceMutation(updateOrganization, 'update-organization')
export const useSwitchOrganization = () => useWorkspaceMutation(switchOrganization, 'switch-organization')
export const useInviteOrganizationMember = () => useWorkspaceMutation(inviteOrganizationMember, 'invite-member')
export const useChangeMemberRole = () => useWorkspaceMutation(changeOrganizationMemberRole, 'change-member-role')
export const useRemoveOrganizationMember = () => useWorkspaceMutation(removeOrganizationMember, 'remove-member')
export const useRevokeOrganizationInvite = () => useWorkspaceMutation(revokeOrganizationInvite, 'revoke-invite')
export const useTransferOrganizationOwnership = () => useWorkspaceMutation(transferOrganizationOwnership, 'transfer-ownership')
export const useAcceptOrganizationInvite = () => useWorkspaceMutation(acceptOrganizationInvite, 'accept-invite')
export const useLinkGoogleAccount = () => useWorkspaceMutation(linkGoogleAccount, 'link-google-account')
export const useUnlinkAccount = () => useWorkspaceMutation(unlinkAccount, 'unlink-account')
export const useRevokeSession = () => useWorkspaceMutation(revokeSession, 'revoke-session')
export const useRevokeOtherSessions = () => useWorkspaceMutation(revokeOtherSessions, 'revoke-other-sessions')
export const useRevokeAllSessions = () => useWorkspaceMutation(revokeAllSessions, 'revoke-all-sessions')
export const useCreateTopUpCheckout = () => useWorkspaceMutation(createTopUpCheckout, 'create-top-up', { invalidate: false })
export const useCreateSubscriptionCheckout = () => useWorkspaceMutation(createSubscriptionCheckout, 'create-subscription', { invalidate: false })
export const useCreateBillingPortal = () => useWorkspaceMutation(createBillingPortal, 'billing-portal', { invalidate: false })
export const useCreateAutoTopUpSetupIntent = () => useWorkspaceMutation(createAutoTopUpSetupIntent, 'auto-top-up-setup', { invalidate: false })
export const useUpdateAutoTopUp = () => useWorkspaceMutation(updateAutoTopUp, 'update-auto-top-up')
