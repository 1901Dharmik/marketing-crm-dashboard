import { useState } from "react"
import { NavLink, useSearchParams, useNavigate } from "react-router"
import { useResetPassword, errorMessage } from "@/services/authService"
import AuthLayout from "./AuthLayout"
import PasswordInput from "./PasswordInput"
import PasswordStrengthMeter from "./components/PasswordStrengthMeter"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const email = searchParams.get("email")
  const navigate = useNavigate()

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")

  const { mutate: resetPassword, isPending } = useResetPassword()

  const passwordsMatch = confirmPassword && password === confirmPassword
  const passwordsMismatch = confirmPassword && password !== confirmPassword

  if (!token || !email) {
    return (
      <AuthLayout heading="Invalid reset link" subheading="This password reset link is invalid or has expired.">
        <div className="flex flex-col items-center py-4 space-y-4 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <i className="icon-[solar--danger-triangle-bold-duotone] size-6" />
          </div>
          <p className="text-xs text-neutral-content max-w-sm leading-relaxed">
            For security reasons, password recovery tokens expire after a short period. Please request a fresh reset link.
          </p>
          <NavLink to="/auth/forgot-password" className="w-full">
            <Button className="w-full h-9 font-semibold text-xs">Request new reset link</Button>
          </NavLink>
        </div>
      </AuthLayout>
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) return setError("Passwords do not match.")
    if (password.length < 12) return setError("Password must be at least 12 characters.")

    resetPassword({ email, token, password }, {
      onSuccess: () => navigate("/auth/login", { replace: true }),
      onError: (err) => setError(errorMessage(err, "An error occurred while resetting your password.")),
    })
  }

  const backLink = (
    <NavLink
      to="/auth/login"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline transition-colors mb-2"
    >
      <i className="icon-[solar--alt-arrow-left-linear] size-3.5" />
      <span>Back to Sign In</span>
    </NavLink>
  )

  return (
    <AuthLayout backLink={backLink} heading="Set new password" subheading="Choose a strong password to secure your account.">
      {error && (
        <Alert variant="destructive" className="mb-3 py-2 text-xs">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="password" className="text-xs font-semibold text-neutral-text">New password</Label>
          <PasswordInput
            id="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <PasswordStrengthMeter password={password} />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label htmlFor="confirmPassword" className="text-xs font-semibold text-neutral-text">Confirm new password</Label>
            {passwordsMatch && <span className="text-[11px] font-medium text-emerald-600">Passwords match</span>}
            {passwordsMismatch && <span className="text-[11px] font-medium text-rose-600">Passwords don&apos;t match</span>}
          </div>
          <PasswordInput
            id="confirmPassword"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            className={passwordsMismatch ? "border-rose-300" : ""}
          />
        </div>

        <Button
          type="submit"
          disabled={isPending || !password || !confirmPassword}
          className="w-full h-9 text-xs font-semibold"
        >
          {isPending ? "Updating…" : "Update password"}
        </Button>
      </form>

      <div className="mt-5 text-center text-xs text-neutral-content">
        Remembered your password?{" "}
        <NavLink to="/auth/login" className="font-semibold text-primary hover:underline">Sign in</NavLink>
      </div>
    </AuthLayout>
  )
}
