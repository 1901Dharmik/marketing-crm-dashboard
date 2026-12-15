import { Navigate, Outlet, useLocation } from "react-router"
import { useAuth } from "@/context/AuthContext"

export default function PrivateRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === "checking") return null
  if (status !== "authenticated") return <Navigate to="/auth/login" replace state={{ from: `${location.pathname}${location.search}${location.hash}` }} />

  return <Outlet />
}
