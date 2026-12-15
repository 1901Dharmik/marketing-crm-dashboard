import { NavMain } from "@/components/shared/nav-main"
import { NavProjects } from "@/components/shared/nav-projects"
import { NavUser } from "@/components/shared/nav-user"
import { useAuth } from "@/context/AuthContext"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar"

const data = {
  user: {
    name: "Account",
    email: "",
    avatar: "",
  },
  crm: [
    {
      title: "Dashboard",
      url: "/",
      icon: <span className="icon-[solar--widget-2-bold-duotone] text-xl"></span>,
    },
    {
      title: "Customers",
      url: "/customers",
      icon: <span className="icon-[solar--users-group-two-rounded-bold-duotone] text-xl"></span>,
      items: [
        { title: "All Customers", url: "/customers" },
        { title: "Segments", url: "/customers/segments" },
        { title: "Insights", url: "/customers/insights" },
      ],
    },
    {
      title: "Sales",
      url: "/sales",
      icon: <span className="icon-[solar--hand-money-bold-duotone] text-xl"></span>,
      items: [
        { title: "Leads", url: "/sales/leads" },
        { title: "Capture Leads", url: "/sales/leads/capture" },
        { title: "Deals", url: "/sales/deals" },
        { title: "Pipelines", url: "/sales/pipelines" },
        { title: "Quotations", url: "/sales/quotations" },
      ],
    },
    {
      title: "Management",
      url: "/management",
      icon: <span className="icon-[solar--settings-bold-duotone] text-xl"></span>,
      items: [
        { title: "Tasks", url: "/management/tasks" },
        { title: "Calendar", url: "/management/calendar" },
        { title: "Conversations", url: "/management/conversations" },
        { title: "Activity Logs", url: "/management/activity-logs" },
      ],
    },
    {
      title: "Users",
      url: "/users",
      icon: <span className="icon-[solar--user-bold-duotone] text-xl"></span>,
      items: [
        { title: "All Users", url: "/users" },
        { title: "Roles & Permissions", url: "/users/roles" },
        { title: "Departments", url: "/users/departments" },
        { title: "Designations", url: "/users/designations" },
      ],
    },
      {
      title: "Overview",
      url: "/review-management",
      icon: <span className="icon-[solar--widget-2-bold-duotone] text-xl"></span>,
    },
  ],
  marketing: [
    {
      title: "Dashboard",
      url: "/marketing",
      icon: <span className="icon-[solar--widget-2-bold-duotone] text-xl"></span>,
    },
    {
      title: "Campaigns",
      url: "/marketing/campaigns",
      icon: <span className="icon-[solar--target-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "All Campaigns",
          url: "/marketing/campaigns",
          icon: <span className="icon-[solar--layers-bold-duotone] text-lg"></span>,
        },
        {
          title: "Email",
          url: "/marketing/campaigns/email",
          icon: <span className="icon-[solar--letter-bold-duotone] text-lg"></span>,
        },
        {
          title: "SMS",
          url: "/marketing/campaigns/sms",
          icon: <span className="icon-[solar--chat-round-line-bold-duotone] text-lg"></span>,
        },
        {
          title: "RCS",
          url: "/marketing/campaigns/rcs",
          icon: <span className="icon-[solar--chat-round-bold-duotone] text-lg"></span>,
        },
        {
          title: "WhatsApp",
          url: "/marketing/campaigns/whatsapp",
          icon: <span className="icon-[logos--whatsapp-icon] text-lg"></span>,
        },
      ],
    },
    {
      title: "Ads",
      url: "/marketing/ads",
      icon: <span className="icon-[solar--megaphone-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Overview",
          url: "/marketing/ads",
          icon: <span className="icon-[solar--layers-bold-duotone] text-lg"></span>,
        },
        {
          title: "Meta",
          url: "/marketing/ads/meta",
          icon: <span className="icon-[logos--meta-icon] text-lg"></span>,
        },
        {
          title: "Google",
          url: "/marketing/ads/google",
          icon: <span className="icon-[logos--google-ads] text-lg"></span>,
        },
        {
          title: "Creatives",
          url: "/marketing/ads/creatives",
          icon: <span className="icon-[solar--gallery-bold-duotone] text-lg"></span>,
        },
        {
          title: "Performance",
          url: "/marketing/ads/performance",
          icon: <span className="icon-[solar--chart-2-bold-duotone] text-lg"></span>,
        },
      ],
    },
    {
      title: "Audience",
      url: "/marketing/audience",
      icon: <span className="icon-[solar--users-group-two-rounded-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Contacts",
          url: "/marketing/audience/contacts",
          icon: <span className="icon-[solar--user-id-bold-duotone] text-lg"></span>,
        },
        {
          title: "Segments",
          url: "/marketing/audience/segments",
          icon: <span className="icon-[solar--pie-chart-2-bold-duotone] text-lg"></span>,
        },
        {
          title: "Lists",
          url: "/marketing/audience/lists",
          icon: <span className="icon-[solar--checklist-minimalistic-bold-duotone] text-lg"></span>,
        },
        {
          title: "Forms",
          url: "/marketing/audience/forms",
          icon: <span className="icon-[solar--document-add-bold-duotone] text-lg"></span>,
        },
        {
          title: "Suppressions",
          url: "/marketing/audience/suppressions",
          icon: <span className="icon-[solar--forbidden-circle-bold-duotone] text-lg"></span>,
        },
      ],
    },
    {
      title: "Templates",
      url: "/marketing/templates",
      icon: <span className="icon-[solar--document-text-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Email",
          url: "/marketing/templates/email",
          icon: <span className="icon-[solar--letter-bold-duotone] text-lg"></span>,
        },
        {
          title: "SMS",
          url: "/marketing/templates/sms",
          icon: <span className="icon-[solar--chat-round-line-bold-duotone] text-lg"></span>,
        },
        {
          title: "RCS",
          url: "/marketing/templates/rcs",
          icon: <span className="icon-[solar--chat-round-bold-duotone] text-lg"></span>,
        },
        {
          title: "WhatsApp",
          url: "/marketing/templates/whatsapp",
          icon: <span className="icon-[logos--whatsapp-icon] text-lg"></span>,
        },
      ],
    },
    {
      title: "Automation",
      url: "/marketing/automation",
      icon: <span className="icon-[solar--bolt-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Journeys",
          url: "/marketing/automation/journeys",
          icon: <span className="icon-[solar--routing-2-bold-duotone] text-lg"></span>,
        },
        {
          title: "Triggers",
          url: "/marketing/automation/triggers",
          icon: <span className="icon-[solar--bolt-circle-bold-duotone] text-lg"></span>,
        },
      ],
    },
    {
      title: "Analytics",
      url: "/marketing/analytics",
      icon: <span className="icon-[solar--chart-2-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Performance",
          url: "/marketing/analytics/performance",
          icon: <span className="icon-[solar--graph-up-bold-duotone] text-lg"></span>,
        },
        {
          title: "Attribution",
          url: "/marketing/analytics/attribution",
          icon: <span className="icon-[solar--branching-paths-up-bold-duotone] text-lg"></span>,
        },
        {
          title: "Reports",
          url: "/marketing/analytics/reports",
          icon: <span className="icon-[solar--document-bold-duotone] text-lg"></span>,
        },
      ],
    },
    {
      title: "Settings",
      url: "/settings/profile",
      icon: <span className="icon-[solar--settings-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Profile",
          url: "/settings/profile",
          icon: <span className="icon-[solar--buildings-2-bold-duotone] text-lg"></span>,
        },
        {
          title: "Members",
          url: "/settings/members",
          icon: <span className="icon-[solar--users-group-rounded-bold-duotone] text-lg"></span>,
        },
        {
          title: "Security",
          url: "/settings/security",
          icon: <span className="icon-[solar--shield-user-bold-duotone] text-lg"></span>,
        },
        {
          title: "Billing & credits",
          url: "/settings/billing",
          icon: <span className="icon-[solar--wallet-money-bold-duotone] text-lg"></span>,
        },
      ],
    },
  ],
  contacts: [
    {
      name: "Insights",
      url: "/customers/insights",
      icon: <span className="icon-[solar--chart-2-bold-duotone] text-xl"></span>,
    },
    {
      name: "Segments",
      url: "/marketing/audience/segments",
      icon: <span className="icon-[solar--pie-chart-2-bold-duotone] text-xl"></span>,
    },
    {
      name: "Contacts",
      url: "/marketing/audience/contacts",
      icon: <span className="icon-[solar--user-id-bold-duotone] text-xl"></span>,
    },
  ],
  management: [
    {
      name: "Calendar",
      url: "/management/calendar",
      icon: <span className="icon-[solar--calendar-bold-duotone] text-xl"></span>,
    },
    {
      name: "Conversations",
      url: "/conversations",
      icon: <span className="icon-[solar--chat-round-dots-bold-duotone] text-xl"></span>,
    },
  ],
  whatsapp: [
    {
      name: "Whatsapp Campaign",
      url: "/whatsapp-campaign",
      icon: <span className="icon-[logos--whatsapp-icon] text-xl"></span>,
    },
    {
      name: "Campaign Performance",
      url: "/whatsapp-campaign/performance",
      icon: <span className="icon-[solar--chart-2-bold-duotone] text-xl"></span>,
    },
  ],
  emailMarketing: [
    {
      name: "Email Campaign",
      url: "/email-campaigns",
      icon: <span className="icon-[selfhst--ksuite-mail] text-xl"></span>,
    },
    {
      name: "Campaign Performance",
      url: "/email-campaign-performance",
      icon: <span className="icon-[solar--chart-2-bold-duotone] text-xl"></span>,
    },
  ],
  smsMarketing: [
    {
      name: "SMS Campaign",
      url: "/sms-campaigns",
      icon: <span className="icon-[solar--chat-round-dots-bold-duotone] text-xl"></span>,
    },
    {
      name: "Campaign Performance",
      url: "/sms-campaign-performance",
      icon: <span className="icon-[solar--chart-2-bold-duotone] text-xl"></span>,
    },
  ],
  advertisements: [
    {
      name: "Ads",
      url: "/ads",
      icon: <span className="icon-[flat-color-icons--advertising] text-xl"></span>,
    },
    {
      name: "Ads Performance",
      url: "/ads-performance",
      icon: <span className="icon-[solar--chart-2-bold-duotone] text-xl"></span>,
    },
  ],
  channels: [
    {
      title: "Overview",
      url: "/review-management",
      icon: <span className="icon-[solar--widget-2-bold-duotone] text-xl"></span>,
    },
    {
      title: "Channels",
      url: "/channels",
      icon: <span className="icon-[solar--share-circle-bold-duotone] text-xl"></span>,
      items: [
        {
          title: "Google",
          url: "/channels/google",
          icon: <span className="icon-[devicon--google] text-lg"></span>,
        },
        {
          title: "Zomato",
          url: "/channels/zomato",
          icon: (
            <span className="flex size-4.5 shrink-0 items-center justify-center rounded-[4px] bg-[#E23744]">
              <span className="icon-[simple-icons--zomato] text-[10px] text-white"></span>
            </span>
          ),
        },
        {
          title: "Swiggy",
          url: "/channels/swiggy",
          icon: <span className="icon-[simple-icons--swiggy] text-lg text-[#FC8019]"></span>,
        },
        {
          title: "WhatsApp",
          url: "/channels/whatsapp",
          icon: <span className="icon-[logos--whatsapp-icon] text-lg"></span>,
        },
        {
          title: "Facebook",
          url: "/channels/facebook",
          icon: <span className="icon-[logos--facebook] text-lg"></span>,
        },
        {
          title: "Instagram",
          url: "/channels/instagram",
          icon: <span className="icon-[skill-icons--instagram] text-lg"></span>,
        },
      ],
    },
    {
      title: "Outlet Mapping",
      url: "/outlet-mapping",
      icon: <span className="icon-[solar--routing-2-bold-duotone] text-xl"></span>,
    },
  ],
}

export function AppSidebar(props) {
  const { user, logout } = useAuth()
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent>
        <NavMain items={data.crm} label="CRM" />
        <NavProjects projects={data.contacts} label="Contacts" addLink="/marketing/audience/contacts/add" />
        <NavProjects projects={data.whatsapp} label="Whatsapp" addLink="/whatsapp-campaign/templates" />
        <NavProjects projects={data.management} label="Management" />
        <NavProjects projects={data.emailMarketing} label="Email Marketing" addLink="/email-campaigns/add" />
        <NavProjects projects={data.smsMarketing} label="SMS Marketing" addLink="/sms-campaigns/add" />
        <NavProjects
          projects={data.advertisements}
          label="Advertisements"
          actions={[
            { title: "Meta Ads", url: "/ads/meta/add", icon: <span className="icon-[logos--meta-icon] text-sm" /> },
            { title: "Google Ads", url: "/ads/google/add", icon: <span className="icon-[logos--google-ads] text-sm" /> },
          ]}
        />
        <NavMain items={data.channels} label="REPUTATION" addLink="/channels" addTitle="Add Channel" />
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-1 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2">
        <NavUser user={{ ...data.user, name: user?.name || data.user.name, email: user?.email || data.user.email }} onLogout={logout} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
