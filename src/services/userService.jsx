import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/utils/token'

export const useGetUsers = (params = {}, options = {}) =>
  useQuery({
    queryKey: ['users', params],
    queryFn: () => api.get('/users', { params }).then((r) => r.data),
    placeholderData: (prev) => prev,
    ...options,
  })

export const useGetRoles = () =>
  useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get('/roles').then((r) => r.data),
  })

/** The list is keyed by ['users', ...]; invalidate the whole prefix after a write. */
const invalidateUsers = (queryClient) => queryClient.invalidateQueries({ queryKey: ['users'] })

export const useBlockUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ user_id, blocked }) =>
      api.patch(`/users/${user_id}/blocked`, { blocked }).then((r) => r.data),
    onSuccess: () => invalidateUsers(queryClient),
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (user_id) => api.delete(`/users/${user_id}`).then((r) => r.data),
    onSuccess: () => invalidateUsers(queryClient),
  })
}
