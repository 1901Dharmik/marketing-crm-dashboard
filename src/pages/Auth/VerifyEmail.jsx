// confirm flow disabled — whole page commented, not deleted
// import { useState } from "react"
// import { NavLink, useSearchParams } from "react-router"
// import { useSendVerificationEmail, errorMessage } from "@/services/authService"
// import AuthLayout from "./AuthLayout"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Alert, AlertDescription } from "@/components/ui/alert"
//
// export default function VerifyEmail() {
//   const [searchParams] = useSearchParams()
//   const emailFromUrl = searchParams.get("email") ?? ""
//   const tokenFromUrl = searchParams.get("token") ?? ""
//
//   const [email, setEmail] = useState(emailFromUrl)
//   const [error, setError] = useState("")
//   const navigate = useNavigate()
//
//   const { mutate: sendLink, isPending: isSending, isSuccess: isSent } = useSendVerificationEmail()
//   const { mutate: verifyEmail, isPending: isVerifying } = useVerifyEmail()
//
//   // Auto-verify once when the link carries a token. The ref guards against
//   // React StrictMode's double mount firing the mutation twice.
//   const autoVerified = useRef(false)
//   useEffect(() => {
//     if (autoVerified.current || !tokenFromUrl || !emailFromUrl) return
//     autoVerified.current = true
//     verifyEmail({ email: emailFromUrl, token: tokenFromUrl }, {
//       onSuccess: () => navigate("/auth/login?verified=1", { replace: true }),
//       onError: (err) => setError(errorMessage(err, "Verification failed. The link may have expired.")),
//     })
//   }, [tokenFromUrl, emailFromUrl, verifyEmail, navigate])
//
//   const handleSendLink = (e) => {
//     e?.preventDefault()
//     setError("")
//     sendLink({ email: email.trim() }, {
//       onError: (err) => setError(errorMessage(err, "An error occurred. Please try again.")),
//     })
//   }
//
//   const backLink = (
//     <NavLink
//       to="/auth/login"
//       className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline transition-colors mb-2"
//     >
//       <i className="icon-[solar--alt-arrow-left-linear] size-3.5" />
//       <span>Back to Sign In</span>
//     </NavLink>
//   )
//
//   // Token in URL → verify automatically; only show a retry if it failed
//   if (tokenFromUrl && emailFromUrl) {
//     return (
//       <AuthLayout backLink={backLink} heading="Verify your email" subheading="Confirming your email address…">
//         {error ? (
//           <>
//             <Alert variant="destructive" className="mb-3 py-2 text-xs">
//               <AlertDescription>{error}</AlertDescription>
//             </Alert>
//             <Button
//               onClick={() => {
//                 autoVerified.current = false
//                 setError("")
//                 verifyEmail({ email: emailFromUrl, token: tokenFromUrl }, {
//                   onSuccess: () => navigate("/auth/login?verified=1", { replace: true }),
//                   onError: (err) => setError(errorMessage(err, "Verification failed. The link may have expired.")),
//                 })
//               }}
//               disabled={isVerifying}
//               className="w-full h-9 text-xs font-semibold"
//             >
//               {isVerifying ? "Verifying…" : "Try again"}
//             </Button>
//           </>
//         ) : (
//           <div className="space-y-4">
//             <div className="rounded-xl border border-neutral-stroke bg-muted/40 p-4 text-center space-y-2">
//               <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
//                 <i className="icon-[solar--letter-bold-duotone] size-5" />
//               </div>
//               <p className="text-xs text-neutral-content">Verifying email for <span className="font-medium text-neutral-text">{emailFromUrl}</span></p>
//             </div>
//             <p className="text-center text-xs text-neutral-content">This only takes a moment.</p>
//           </div>
//         )}
//       </AuthLayout>
//     )
//   }
//
//   // No token → send verification link form
//   return (
//     <AuthLayout
//       backLink={backLink}
//       heading={isSent ? "Check your inbox" : "Verify your email"}
//       subheading={
//         isSent
//           ? `A verification link has been sent to ${email.trim()}.`
//           : "Enter your email to receive a verification link."
//       }
//     >
//       {error && (
//         <Alert variant="destructive" className="mb-3 py-2 text-xs">
//           <AlertDescription>{error}</AlertDescription>
//         </Alert>
//       )}
//
//       {!isSent ? (
//         <form onSubmit={handleSendLink} className="space-y-3.5">
//           <div className="space-y-1">
//             <Label htmlFor="email" className="text-xs font-semibold text-neutral-text">Email address</Label>
//             <Input
//               id="email"
//               type="email"
//               placeholder="name@company.com"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//               autoComplete="email"
//               className="h-9 text-xs sm:text-[13px] bg-white border-neutral-stroke/80 placeholder:text-neutral-content/40 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20"
//             />
//           </div>
//           <Button type="submit" disabled={isSending || !email} className="w-full h-9 text-xs font-semibold">
//             {isSending ? "Sending…" : "Send verification link"}
//           </Button>
//         </form>
//       ) : (
//         <div className="space-y-4">
//           <div className="rounded-xl border border-neutral-stroke bg-muted/40 p-4 text-center space-y-2">
//             <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
//               <i className="icon-[solar--letter-bold-duotone] size-5" />
//             </div>
//             <p className="text-[11px] text-neutral-content leading-relaxed">
//               Check your inbox and spam folder. The link expires in 24 hours.
//             </p>
//           </div>
//           <Button
//             type="button"
//             variant="outline"
//             onClick={handleSendLink}
//             disabled={isSending}
//             className="w-full h-9 text-xs font-semibold border-neutral-stroke bg-white hover:bg-neutral-background text-neutral-text"
//           >
//             {isSending ? "Sending…" : "Resend link"}
//           </Button>
//         </div>
//       )}
//     </AuthLayout>
//   )
// }

export default function VerifyEmail() {
  return null
}
