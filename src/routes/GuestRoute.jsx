import { Navigate, Outlet } from "react-router"
import { useAuth } from "@/context/AuthContext"

export default function GuestRoute() {
  const { status } = useAuth()

  if (status === "checking") return null
  if (status === "authenticated") return <Navigate to="/" replace />

  return <Outlet />
}
