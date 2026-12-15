import { useLocation } from "react-router"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "./app-sidebar"
import Header from "./header"
import SettingsSidebar from "@/pages/Settings/Sidebar"
import { Outlet } from "react-router"

// Routes where the sidebar should be collapsed by default (icon-only)
const COLLAPSED_ROUTES = ["/activity-logs"]

// Pages that show the settings rail; excludes /marketing/settings/domains.
const SETTINGS_ROUTES = ["/settings/profile", "/settings/members", "/settings/security", "/settings/billing"]

const Layout = () => {
  const { pathname } = useLocation()

  const sidebarDefaultOpen = !COLLAPSED_ROUTES.some((r) =>
    pathname.startsWith(r)
  )

  const isSettings = SETTINGS_ROUTES.includes(pathname)

  return (
    <SidebarProvider
      defaultOpen={sidebarDefaultOpen}
      className="flex flex-col h-screen w-full overflow-hidden"
    >
      <Header />
      <div className="flex flex-1 min-h-0 w-full relative">
        <AppSidebar className="top-14! h-[calc(100vh-56px)]!" />

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* The settings rail scrolls on its own; the page column scrolls separately. */}
            {isSettings ? (
              <div className="flex min-w-0 flex-1">
                <SettingsSidebar />
                <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-muted/20">
                  <main className="p-0">
                    <Outlet />
                  </main>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-muted/20">
                <main className="p-0">
                  <Outlet />
                </main>
              </div>
            )}
          </div>
        </div>
      </div>
    </SidebarProvider>
  )
}

export default Layout
