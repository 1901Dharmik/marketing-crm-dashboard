import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/utils/token'

const invalidateRoles = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: ['roles'] })
}

export const useGetRoles = () =>
  useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get('/roles').then((r) => r.data),
  })

export const useGetRole = (id) =>
  useQuery({
    queryKey: ['roles', id],
    queryFn: () => api.get(`/roles/${id}`).then((r) => r.data),
    enabled: Boolean(id),
  })

export const useCreateRole = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.post('/roles', data).then((r) => r.data),
    onSuccess: () => invalidateRoles(queryClient),
  })
}

export const useUpdateRole = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.put(`/roles/${id}`, data).then((r) => r.data),
    onSuccess: () => invalidateRoles(queryClient),
  })
}

export const useDeleteRole = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/roles/${id}`).then((r) => r.data),
    onSuccess: () => invalidateRoles(queryClient),
  })
}

export const useGetRoleUsers = (id) =>
  useQuery({
    queryKey: ['roles', id, 'users'],
    queryFn: () => api.get(`/roles/${id}/users`).then((r) => r.data),
    enabled: Boolean(id),
  })

export const useAssignRoleUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, user_id }) => api.post(`/roles/${id}/users`, { user_id }).then((r) => r.data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['roles', variables.id, 'users'] })
    },
  })
}

export const useRemoveRoleUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, userId }) => api.delete(`/roles/${id}/users/${userId}`).then((r) => r.data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['roles', variables.id, 'users'] })
    },
  })
}
