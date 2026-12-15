import { NavLink } from 'react-router'
import { CreditCard, List, ShieldCheck, UserRound, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useIsMobile } from '@/hooks/use-mobile'

const ITEMS = [
  { to: '/settings/profile', label: 'Profile', Icon: UserRound },
  { to: '/settings/members', label: 'Members', Icon: Users },
  { to: '/settings/security', label: 'Security', Icon: ShieldCheck },
  { to: '/settings/billing', label: 'Billing & credits', Icon: CreditCard },
]

function Item({ to, label, Icon, className = '' }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
          isActive
            ? 'bg-primary-light font-medium text-primary-brand'
            : 'text-neutral-content hover:bg-muted hover:text-neutral-text'
        } ${className}`
      }
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

export default function SettingsSidebar() {
  const phone = useIsMobile()

  if (phone) {
    return (
      <nav aria-label="Settings" className="w-full border-b border-neutral-stroke bg-neutral-white p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2">
              <List aria-hidden="true" className="size-4" />
              Settings
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {ITEMS.map(({ to, label, Icon }) => (
              <DropdownMenuItem key={to} asChild>
                <NavLink to={to} className="gap-2.5">
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {label}
                </NavLink>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
    )
  }

  return (
    <nav aria-label="Settings" className="shrink-0 border-r border-neutral-stroke bg-neutral-white">
      <ScrollArea className="h-full w-60">
        <div className="p-3">
          <p className="px-2.5 pb-2 text-xs font-semibold tracking-wide text-neutral-sub-content uppercase">
            Settings
          </p>
          <ul className="flex flex-col gap-1">
            {ITEMS.map((item) => (
              <li key={item.to}>
                <Item {...item} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </ScrollArea>
    </nav>
  )
}
