import { useMutation } from '@tanstack/react-query'
import api from '@/utils/token'

export const errorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error?.message ||
  error?.response?.data?.errors?.[0]?.message ||
  fallback

export const useLogin = () => useMutation({
  mutationFn: ({ email, password }) =>
    api.post('/auth/login', { email, password }).then((r) => r.data),
})

export const useGoogleLogin = () => useMutation({
  mutationFn: ({ idToken, inviteToken }) => api.post('/auth/google', { idToken, inviteToken }).then((r) => r.data),
})

export const useRegister = () => useMutation({
  mutationFn: ({ username, organization, email, password, inviteToken }) =>
    api.post('/auth/register', { username, organization, email, password, inviteToken }).then((r) => r.data),
})

export async function getInvitationPreview(token) {
  const response = await api.post('/auth/invitations/preview', { token })
  return response.data?.data
}

export const useForgotPassword = () => useMutation({
  mutationFn: ({ email }) =>
    api.post('/auth/forgot-password', { email }).then((r) => r.data),
})

export const useResetPassword = () => useMutation({
  mutationFn: ({ email, token, password }) =>
    api.post('/auth/reset-password', { email, token, password }).then((r) => r.data),
})

export const useChangePassword = () => useMutation({
  mutationFn: ({ current_password, password }) =>
    api.post('/auth/change-password', { current_password, password }).then((r) => r.data),
})

export const useSendVerificationEmail = () => useMutation({
  mutationFn: ({ email }) =>
    api.post('/auth/send-verification-email', { email }).then((r) => r.data),
})

export const useVerifyEmail = () => useMutation({
  mutationFn: ({ email, token }) =>
    api.post('/auth/verify-email', { email, token }).then((r) => r.data),
})
