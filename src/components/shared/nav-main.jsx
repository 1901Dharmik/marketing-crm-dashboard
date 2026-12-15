"use client"

import { useState } from "react"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarGroupAction,
} from "@/components/ui/sidebar"
import { NavCollapsedMenu } from "@/components/shared/nav-collapsed-menu"
import { NavAccordionMenu } from "@/components/shared/nav-accordion-menu"
import { Link } from "react-router"
import { Plus } from "lucide-react"

export function NavMain({ items, label = "CRM", addLink, addLabel, addTitle }) {
  const [activeHover, setActiveHover] = useState(null)
  const actionTitle = addTitle || (addLabel ? `Add ${addLabel}` : `Add ${label}`)

  return (
    <SidebarGroup>
      {label ? <SidebarGroupLabel>{label}</SidebarGroupLabel> : null}
      {addLink && (
        <SidebarGroupAction title={actionTitle} asChild>
          <Link to={addLink}>
            <Plus /> <span className="sr-only">{actionTitle}</span>
          </Link>
        </SidebarGroupAction>
      )}
      <SidebarMenu className="px-2 border-b py-1 gap-1">
        {items.map((item) => (
          <NavCollapsedMenu
            key={`collapsed-${item.title}`}
            item={item}
            activeHover={activeHover}
            setActiveHover={setActiveHover}
          />
        ))}
        <NavAccordionMenu items={items} />
      </SidebarMenu>
    </SidebarGroup>
  )
}
