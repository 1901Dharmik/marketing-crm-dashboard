"use client"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroupAction,
} from "@/components/ui/sidebar"
import { Plus } from "lucide-react"
import { Link, useLocation } from "react-router"

export function NavProjects({ projects, label = "Projects", addLink, actions }) {
  const location = useLocation()

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">{label}</SidebarGroupLabel>
      {actions ? (
        <div className="absolute top-3 right-3 flex items-center gap-1 group-data-[collapsible=icon]:hidden">
          {actions.map((action, index) => (
            <Link key={index} to={action.url} title={action.title} className="flex aspect-square w-5 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              {action.icon}
            </Link>
          ))}
        </div>
      ) : addLink ? (
        <SidebarGroupAction title={`Add ${label}`} asChild>
          <Link to={addLink}>
            <Plus /> <span className="sr-only">Add {label}</span>
          </Link>
        </SidebarGroupAction>
      ) : null}
      <SidebarMenu className="border-b py-1 px-2">
        {projects?.map((item) => {
          const pathname = location.pathname
          const isExact = pathname === item.url
          const hasMoreSpecificSibling = projects.some(
            (other) =>
              other.url !== item.url &&
              other.url.startsWith(`${item.url}/`) &&
              (pathname === other.url || pathname.startsWith(`${other.url}/`))
          )
          const isDetailsForPerformance =
            item.url.endsWith("/performance") &&
            pathname === item.url.replace("/performance", "/details")
          const isNested =
            item.url !== "/" &&
            pathname.startsWith(`${item.url}/`) &&
            !hasMoreSpecificSibling &&
            !pathname.endsWith("/details")
          const active = isExact || isDetailsForPerformance || isNested

          return (
            <SidebarMenuItem className="py-0.5" key={item.name}>
              <SidebarMenuButton asChild tooltip={item.name} isActive={active}>
                <Link to={item.url}>
                  {item.icon}
                  <span className="text-xs group-data-[collapsible=icon]:hidden">{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
