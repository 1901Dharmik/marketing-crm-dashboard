"use client"

import { NavLink, useLocation } from "react-router"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { ChevronRightIcon } from "lucide-react"
import { isRouteActive } from "@/components/shared/is-route-active"

export function NavCollapsedMenu({ item, activeHover, setActiveHover }) {
  const location = useLocation()
  const isOpen = activeHover === item.title
  const isActive = isRouteActive(location.pathname, item.url) || item.items?.some(subItem => isRouteActive(location.pathname, subItem.url))

  return (
    <SidebarMenuItem className="hidden group-data-[collapsible=icon]:block">
      <HoverCard
        open={isOpen}
        onOpenChange={(open) => {
          if (open) setActiveHover(item.title)
          else if (activeHover === item.title) setActiveHover(null)
        }}
        openDelay={0}
        closeDelay={50}
      >
        <HoverCardTrigger asChild>
          <SidebarMenuButton
            isActive={isActive}
            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            asChild={!item.items?.length}
          >
            {!item.items?.length ? (
              <NavLink to={item.url}>
                {item.icon}
                <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
              </NavLink>
            ) : (
              <>
                {item.icon}
                <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[collapsible=icon]:hidden" />
              </>
            )}
          </SidebarMenuButton>
        </HoverCardTrigger>

        <HoverCardContent
          side="right"
          align="start"
          sideOffset={16}
          className={`p-1 z-50 min-w-48 overflow-hidden rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 border-0 ${item.items?.length > 0 ? "w-48" : "w-max"}`}
        >
          {item.items?.length > 0 ? (
            <div className="flex flex-col w-full">
              <div className="px-2 border-b py-2 text-xs font-medium text-muted-foreground mb-1">
                {item.title}
              </div>
              {item.items.map((subItem) => (
                <NavLink
                  key={subItem.title}
                  to={subItem.url}
                  className={`flex items-center gap-2 rounded-md px-1.5 py-1 text-sm outline-hidden select-none hover:bg-muted hover:text-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0 ${isRouteActive(location.pathname, subItem.url) ? 'bg-primary/10 text-primary' : ''}`}
                >
                  {subItem.icon && subItem.icon}
                  <span>{subItem.title}</span>
                </NavLink>
              ))}
            </div>
          ) : (
            <div className="px-1.5 py-1 text-sm font-medium">
              {item.title}
            </div>
          )}
        </HoverCardContent>
      </HoverCard>
    </SidebarMenuItem>
  )
}
