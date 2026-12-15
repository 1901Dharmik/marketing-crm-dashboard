"use client"

import React, { useState } from "react"
import { NavLink, useLocation } from "react-router"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { ChevronRightIcon } from "lucide-react"
import { isRouteActive } from "@/components/shared/is-route-active"

export function NavAccordionMenu({ items }) {
  const location = useLocation()
  const [openItem, setOpenItem] = useState(() => {
    return items.find((item) =>
      item.isActive || isRouteActive(location.pathname, item.url) || item.items?.some(subItem => isRouteActive(location.pathname, subItem.url))
    )?.title || ""
  })

  return (
    <>
      {items.map((item) => (
        <React.Fragment key={item.title}>
          {item.items?.length > 0 ? (
            <Collapsible
              open={openItem === item.title}
              onOpenChange={(isOpen) => setOpenItem(isOpen ? item.title : "")}
              asChild
              className="group/collapsible group-data-[collapsible=icon]:hidden"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    isActive={isRouteActive(location.pathname, item.url)}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                    <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild isActive={isRouteActive(location.pathname, subItem.url)}>
                          <NavLink to={subItem.url} className="flex items-center gap-2">
                            {subItem.icon}
                            <span>{subItem.title}</span>
                          </NavLink>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          ) : (
            <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
              <SidebarMenuButton asChild isActive={isRouteActive(location.pathname, item.url)}>
                <NavLink to={item.url}>
                  {item.icon}
                  <span>{item.title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </React.Fragment>
      ))}
    </>
  )
}
