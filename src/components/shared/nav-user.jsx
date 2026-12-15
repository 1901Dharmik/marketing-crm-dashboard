"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { ChevronsUpDownIcon, User, LogOut } from "lucide-react"
import { useNavigate } from "react-router"

export function NavUser({ user = {}, onLogout }) {
  const { isMobile } = useSidebar()
  const navigate = useNavigate()

  const fullName = user?.name || "Account"
  const email = user?.email || ""
  const initials = fullName?.charAt(0)?.toUpperCase() || "U"

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={user?.avatar} alt={fullName} />
                <AvatarFallback className="text-primary-foreground bg-primary font-semibold">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">{fullName}</span>
                <span className="truncate text-[10px] text-muted-foreground">{email}</span>
              </div>
              <ChevronsUpDownIcon className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64 p-1 rounded-xl"
            side={isMobile ? "bottom" : "top"}
            align="start"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-2 font-normal">
              <div className="flex items-center gap-2 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user?.avatar} alt={fullName} />
                  <AvatarFallback className="rounded-lg bg-muted text-muted-foreground font-semibold">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                  <span className="truncate font-semibold">{fullName}</span>
                  <span className="truncate text-[10px] text-muted-foreground">{email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="m-0 bg-border/50" />
            <DropdownMenuItem
              onClick={() => navigate("/settings/profile")}
              className="gap-2 py-1.5 cursor-pointer focus:bg-muted rounded-md"
            >
              <User className="size-3.5 text-muted-foreground" />
              <span className="text-sm">Profile</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-border/50" />
            <DropdownMenuItem
              onClick={onLogout}
              className="gap-2 py-1.5 cursor-pointer focus:bg-muted rounded-md text-destructive focus:text-destructive"
            >
              <LogOut className="size-3.5" />
              <span className="text-sm">Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
