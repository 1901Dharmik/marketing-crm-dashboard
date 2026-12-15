import {
  Building2,
  Briefcase,
  Shield,
  Users,
  LayoutDashboard,
  Settings,
  Fingerprint,
  CalendarDays,
  Sparkles,
  ShoppingBag,
  Shapes,
} from 'lucide-react'

/**
 * Resources known to the system.
 * `key` must match the `resource` field in the backend Permission schema.
 */
export const RESOURCES = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'department', label: 'Departments', icon: Building2 },
  { key: 'designation', label: 'Designations', icon: Briefcase },
  { key: 'role', label: 'Roles & Permissions', icon: Shield },
  { key: 'attendance', label: 'Attendance', icon: Fingerprint },
  { key: 'calendar', label: 'Calendar', icon: CalendarDays },
  { key: 'ai_chat', label: 'AI Chat', icon: Sparkles },
  { key: 'brand', label: 'Brands', icon: ShoppingBag },
  { key: 'category', label: 'Categories', icon: Shapes },
  { key: 'user', label: 'Users', icon: Users },
  { key: 'settings', label: 'Settings', icon: Settings },
  { key: 'employee', label: 'Employees', icon: Users },
  { key: 'contact', label: 'Contacts', icon: Users },
]

/** All possible RoleAction values, with matrix column headers. */
export const ACTIONS = [
  { key: 'menuVisible', label: 'Visible' },
  { key: 'read', label: 'Read' },
  { key: 'readone', label: 'Read One' },
  { key: 'create', label: 'Create' },
  { key: 'update', label: 'Update' },
  { key: 'delete', label: 'Delete' },
  { key: 'export', label: 'Export' },
]
