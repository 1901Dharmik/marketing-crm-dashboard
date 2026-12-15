import { useEffect, useState } from "react"
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google"
import { NavLink, useLocation, useNavigate, useSearchParams } from "react-router"
import { useGoogleLogin, useLogin, errorMessage } from "@/services/authService"
import { setToken } from "@/utils/token"
import { useAuth } from "@/context/AuthContext"
import AuthLayout from "./AuthLayout"
import PasswordInput from "./PasswordInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const { mutate: login, isPending: loginPending } = useLogin()
  const { mutate: googleLogin, isPending: googlePending } = useGoogleLogin()
  const { fetchProfile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const justVerified = searchParams.get("verified") === "1"
  const inviteToken = searchParams.get("inviteToken") || undefined
  const inviteAccepted = searchParams.get("invitationAccepted") === "1"
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const isPending = loginPending || googlePending

  useEffect(() => {
    const invitedEmail = searchParams.get("email")
    if (invitedEmail) setEmail(invitedEmail)
  }, [searchParams])

  const finishLogin = async (data) => {
    setToken(data.token)
    await fetchProfile()
    const inviteReturn = inviteToken ? `/accept-invitation?token=${encodeURIComponent(inviteToken)}` : undefined
    navigate(data.invitationAccepted ? "/settings/members" : (location.state?.from || inviteReturn || (inviteAccepted ? "/settings/members" : "/")), { replace: true })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")
    login({ email: email.trim(), password }, {
      onSuccess: finishLogin,
      onError: (err) => setError(errorMessage(err, "Email or password is incorrect.")),
    })
  }

  const handleGoogleLogin = (credential) => {
    if (!credential) return
    setError("")
    googleLogin({ idToken: credential, inviteToken }, {
      onSuccess: finishLogin,
      onError: (err) => setError(errorMessage(err, "Google sign-in failed.")),
    })
  }

  return (
    <AuthLayout heading="Sign in" subheading="Enter your account details to access your workspace.">
      {justVerified && !error && (
        <Alert className="mb-3.5 py-2 text-xs">
          <AlertDescription>Email verified. You can sign in now.</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive" className="mb-3.5 py-2 text-xs">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {inviteAccepted && <Alert className="mb-3.5 py-2 text-xs"><AlertDescription>Your account is ready. Sign in to open the invited workspace.</AlertDescription></Alert>}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <Label htmlFor="email" className="text-xs font-semibold text-neutral-text">Email address</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="h-9 text-xs sm:text-[13px]"
          />
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-xs font-semibold text-neutral-text">Password</Label>
            <NavLink to="/auth/forgot-password" className="text-[11px] font-medium text-primary hover:underline">
              Forgot password?
            </NavLink>
          </div>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" disabled={isPending || !email || !password} className="h-9 w-full text-xs font-semibold">
          {isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      {googleClientId && <div className="mt-4 flex justify-center"><GoogleOAuthProvider clientId={googleClientId}><GoogleLogin onSuccess={(result) => handleGoogleLogin(result.credential)} onError={() => setError("Google sign-in was cancelled or unavailable.")} text="continue_with" shape="rectangular" /></GoogleOAuthProvider></div>}
      <p className="mt-5 text-center text-xs text-neutral-content">
        Don&apos;t have an account?{" "}
        <NavLink to={inviteToken ? `/auth/register?inviteToken=${encodeURIComponent(inviteToken)}` : "/auth/register"} className="font-semibold text-primary hover:underline">Create one</NavLink>
      </p>
    </AuthLayout>
  )
}
