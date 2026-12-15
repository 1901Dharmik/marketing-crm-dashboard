/**
 * Digits only, with a leading 91 stripped — so `+91 98765 43210` and
 * `9876543210` both come back as 10 digits.
 */
export function normalizePhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits
}
