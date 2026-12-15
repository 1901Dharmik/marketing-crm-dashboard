export const formatDate = (value) =>
  value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—'

export const errorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback
