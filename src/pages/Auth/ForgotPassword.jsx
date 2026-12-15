import { useState } from "react"
import { NavLink } from "react-router"
import { useForgotPassword, errorMessage } from "@/services/authService"
import AuthLayout from "./AuthLayout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")

  const { mutate: forgotPassword, isPending, isSuccess } = useForgotPassword()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")
    forgotPassword({ email: email.trim() }, {
      onError: (err) => setError(errorMessage(err, "An error occurred. Please try again.")),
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
    <AuthLayout
      backLink={backLink}
      heading={isSuccess ? "Check your inbox" : "Reset your password"}
      subheading={
        isSuccess
          ? `If ${email.trim()} has an account, a reset link is on its way.`
          : "Enter your account email and we'll send you a recovery link."
      }
    >
      {error && (
        <Alert variant="destructive" className="mb-3 py-2 text-xs">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!isSuccess ? (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <Label htmlFor="email" className="text-xs font-semibold text-neutral-text">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="h-9 text-xs sm:text-[13px] bg-white border-neutral-stroke/80 placeholder:text-neutral-content/40 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20"
            />
          </div>
          <Button type="submit" disabled={isPending || !email} className="w-full h-9 text-xs font-semibold">
            {isPending ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-neutral-stroke bg-muted/40 p-4 text-center space-y-2">
            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <i className="icon-[solar--letter-bold-duotone] size-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-neutral-text">If that email has an account</h3>
              <p className="text-[11px] text-neutral-content mt-1 leading-relaxed">
                A reset link is on its way — check your inbox and spam folder. The link expires in 15 minutes.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSubmit}
              disabled={isPending}
              className="w-full h-9 text-xs font-semibold border-neutral-stroke bg-white hover:bg-neutral-background text-neutral-text"
            >
              {isPending ? "Sending…" : "Send the link again"}
            </Button>
            <NavLink to="/auth/login" className="block w-full">
              <Button className="w-full h-9 text-xs font-semibold">Return to sign in</Button>
            </NavLink>
          </div>
        </div>
      )}

      {!isSuccess && (
        <div className="mt-5 text-center text-xs text-neutral-content">
          Remembered your password?{" "}
          <NavLink to="/auth/login" className="font-semibold text-primary hover:underline">Sign in</NavLink>
        </div>
      )}
    </AuthLayout>
  )
}
