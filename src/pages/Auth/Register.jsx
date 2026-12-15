import { useEffect, useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router"
import { getInvitationPreview, useRegister, errorMessage } from "@/services/authService"
import AuthLayout from "./AuthLayout"
import PasswordInput from "./PasswordInput"
import PasswordStrengthMeter from "./components/PasswordStrengthMeter"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function Register() {
  const [searchParams] = useSearchParams()
  const inviteToken = searchParams.get("inviteToken") || undefined
  const [name, setName] = useState("")
  const [organization, setOrganization] = useState("")
  const [email, setEmail] = useState("")
  const [invitePreview, setInvitePreview] = useState(null)
  const [inviteError, setInviteError] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [error, setError] = useState("")

  const { mutate: register, isPending } = useRegister()
  const navigate = useNavigate()

  const passwordsMatch = confirmPassword && password === confirmPassword
  const passwordsMismatch = confirmPassword && password !== confirmPassword

  useEffect(() => {
    if (!inviteToken) return
    let active = true
    getInvitationPreview(inviteToken).then((preview) => {
      if (!active) return
      setInvitePreview(preview)
      setEmail(preview.email)
    }).catch((error) => {
      if (active) setInviteError(errorMessage(error, "This invitation is invalid or expired."))
    })
    return () => { active = false }
  }, [inviteToken])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) return setError("Passwords do not match.")
    if (password.length < 12) return setError("Password must be at least 12 characters.")

    register({ username: name, organization: inviteToken ? undefined : organization.trim(), email, password, inviteToken }, {
      // confirm flow disabled
      // onSuccess: () => navigate(`/auth/verify-email?email=${encodeURIComponent(email)}`),
      onSuccess: () => navigate(`/auth/login?email=${encodeURIComponent(email)}${inviteToken ? "&invitationAccepted=1" : ""}`, { replace: true }),
      onError: (err) => setError(errorMessage(err, "An error occurred during registration.")),
    })
  }

  return (
    <AuthLayout heading={inviteToken ? "Join your team" : "Create your account"} subheading={inviteToken ? "Create your sign-in to join the invited organization." : "Create your CRM account to access your workspace."}>
      {inviteToken && !inviteError && <Alert className="mb-3 py-2 text-xs"><AlertDescription>{invitePreview ? `Invitation to ${invitePreview.organization} as ${invitePreview.role.toLowerCase()}.` : "Checking your invitation…"}</AlertDescription></Alert>}
      {inviteError && <Alert variant="destructive" className="mb-3 py-2 text-xs"><AlertDescription>{inviteError} <NavLink to="/auth/login" className="font-semibold underline">Sign in if you already have an account.</NavLink></AlertDescription></Alert>}
      {error && (
        <Alert variant="destructive" className="mb-3 py-2 text-xs">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="name" className="text-xs font-semibold text-neutral-text">Full name</Label>
          <Input
            id="name"
            type="text"
            placeholder="Rahul Sharma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
            className="h-9 text-xs sm:text-[13px] bg-white border-neutral-stroke/80 placeholder:text-neutral-content/40 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20"
          />
        </div>

        {!inviteToken && <div className="space-y-1">
          <Label htmlFor="organization" className="text-xs font-semibold text-neutral-text">Organization name</Label>
          <Input
            id="organization"
            type="text"
            placeholder="Sajivan Ayurveda"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            required
            minLength={2}
            maxLength={120}
            autoComplete="organization"
            className="h-9 text-xs sm:text-[13px] bg-white border-neutral-stroke/80 placeholder:text-neutral-content/40 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20"
          />
        </div>}

        <div className="space-y-1">
          <Label htmlFor="email" className="text-xs font-semibold text-neutral-text">Work email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            readOnly={Boolean(invitePreview)}
            autoComplete="email"
            className="h-9 text-xs sm:text-[13px] bg-white border-neutral-stroke/80 placeholder:text-neutral-content/40 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="password" className="text-xs font-semibold text-neutral-text">Password</Label>
          <PasswordInput
            id="password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <PasswordStrengthMeter password={password} />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label htmlFor="confirmPassword" className="text-xs font-semibold text-neutral-text">Confirm password</Label>
            {passwordsMatch && <span className="text-[11px] font-medium text-emerald-600">Passwords match</span>}
            {passwordsMismatch && <span className="text-[11px] font-medium text-rose-600">Passwords don&apos;t match</span>}
          </div>
          <PasswordInput
            id="confirmPassword"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            className={passwordsMismatch ? "border-rose-300" : ""}
          />
        </div>

        <label className="flex items-start gap-2 text-xs leading-relaxed text-neutral-content cursor-pointer pt-0.5 select-none">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-0.5 size-3.5 shrink-0 rounded border-neutral-stroke accent-primary"
          />
          <span>
            I agree to the{" "}
            <a href="#terms" className="font-medium text-primary hover:underline">Terms of Service</a>
            {" "}and{" "}
            <a href="#privacy" className="font-medium text-primary hover:underline">Privacy Policy</a>.
          </span>
        </label>

        <Button
          type="submit"
          disabled={isPending || !name || (!inviteToken && organization.trim().length < 2) || !email || !password || !confirmPassword || !agreeTerms || (Boolean(inviteToken) && !invitePreview)}
          className="w-full h-9 text-xs font-semibold"
        >
          {isPending ? "Creating account…" : inviteToken ? "Create account and join" : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-neutral-content">
        Already have an account?{" "}
        <NavLink to={inviteToken ? `/auth/login?inviteToken=${encodeURIComponent(inviteToken)}&email=${encodeURIComponent(email)}` : "/auth/login"} className="font-semibold text-primary hover:underline">Sign in</NavLink>
      </p>
    </AuthLayout>
  )
}
