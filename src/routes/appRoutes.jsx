import { createBrowserRouter, Navigate } from "react-router"
import Layout from "@/components/shared/layout"
import ForgotPassword from "@/pages/Auth/ForgotPassword"
import Login from "@/pages/Auth/Login"
import Register from "@/pages/Auth/Register"
import ResetPassword from "@/pages/Auth/ResetPassword"
import Dashboard from "@/pages/Dashboard/Dashboard"
import AddContact from "@/pages/Marketing/Audience/Contacts/AddContact"
import ContactList from "@/pages/Marketing/Audience/Contacts/ContactList"
import DomainList from "@/pages/Marketing/Settings/Domains/DomainList"
import DomainDetail from "@/pages/Marketing/Settings/Domains/DomainDetail"
import AddDomain from "@/pages/Marketing/Settings/Domains/AddDomain"
import Segments from "@/pages/Marketing/Audience/Segments/Segments"
import Roles from "@/pages/Roles/Roles"
import Leads from "@/pages/Sales/Leads"
import CaptureLeads from "@/pages/Sales/CaptureLeads"
import Users from "@/pages/Users/Users"
import ProfilePage from "@/pages/Settings/ProfilePage"
import MembersPage from "@/pages/Settings/MembersPage"
import SecurityPage from "@/pages/Settings/SecurityPage"
import BillingPage from "@/pages/Settings/BillingPage"
import AcceptInvitePage from "@/pages/Settings/AcceptInvitePage"
import GuestRoute from "./GuestRoute"
import PrivateRoute from "./PrivateRoute"
import ErrorBoundary from "@/components/shared/ErrorBoundary"
import Forbidden from "@/pages/Forbidden"
import NotFound from "@/pages/NotFound"
import CampaignDashboard from "@/pages/Marketing/Campaigns/whatsapp/dashboard/CampaignDashboard"
import WhatsappPerformance from "@/pages/Marketing/overview/whatsapp/CampaignPerformance"
import CampaignDetailsPage from "@/pages/Marketing/overview/whatsapp/CampaignDetailsPage"
import EmailCampaignPerformance from "@/pages/Marketing/overview/email/CampaignPerformance"
import EmailCampaignDetailsPage from "@/pages/Marketing/overview/email/CampaignDetailsPage"
import AutomatedCampaigns from "@/pages/Marketing/Campaigns/whatsapp/automated/AutomatedCampaigns"
import BirthdayCampaigns from "@/pages/Marketing/Campaigns/whatsapp/automated/BirthdayCampaigns"
import CreateAutomatedCampaign from "@/pages/Marketing/Campaigns/whatsapp/automated/CreateAutomatedCampaign"
import OneTimeCampaigns from "@/pages/Marketing/Campaigns/whatsapp/one-time/OneTimeCampaigns"
import OneTimeCampaignTemplates from "@/pages/Marketing/Campaigns/whatsapp/one-time/OneTimeCampaignTemplates"
import CreateOneTimeCampaign from "@/pages/Marketing/Campaigns/whatsapp/one-time/CreateOneTimeCampaign"
import CreateTemplate from "@/pages/Marketing/Campaigns/whatsapp/templates/CreateTemplate"
import EmailCampaigns from "@/pages/Marketing/Campaigns/email/dashboard/EmailCampaigns"
import ManagementCalendar from "@/pages/management/calendar/Calendar"
import WhatsappPage from "@/pages/management/conversations/WhatsappPage"
import TemplateList from "@/pages/Marketing/Campaigns/email/Templates/TemplateList"
import CreateEmailTemplate from "@/pages/Marketing/Campaigns/email/Templates/CreateTemplate"

const AppRoutes = createBrowserRouter([
  { path: "/accept-invitation", element: <AcceptInvitePage />, errorElement: <ErrorBoundary /> },
  { path: "/403", element: <Forbidden />, errorElement: <ErrorBoundary /> },
  {
    path: "/auth",
    element: <GuestRoute />,
    errorElement: <ErrorBoundary />,
    children: [
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "reset-password", element: <ResetPassword /> },
    ],
  },
  {
    element: <PrivateRoute />,
    errorElement: <ErrorBoundary />,
    children: [
      { path: "/whatsapp-campaign/templates/create", element: <CreateTemplate /> },
      { path: "/marketing/templates/email/create", element: <CreateEmailTemplate /> },
      { path: "/whatsapp-campaign/one-time/create", element: <CreateOneTimeCampaign /> },
      { path: "/whatsapp-campaign/automated/create", element: <CreateAutomatedCampaign /> },
      {
        path: "/whatsapp-campaign/create",
        element: <Navigate to="/whatsapp-campaign/one-time/templates" replace />,
      },
      {
        path: "/",
        element: <Layout />,
        errorElement: <ErrorBoundary />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "settings/profile", element: <ProfilePage /> },
          { path: "settings/members", element: <MembersPage /> },
          { path: "settings/security", element: <SecurityPage /> },
          { path: "settings/billing", element: <BillingPage /> },
          {
            path: "users",
            children: [
              { index: true, element: <Users /> },
              { path: "roles", element: <Roles /> },
            ],
          },
          {
            path: "sales",
            children: [
              { path: "leads", element: <Leads /> },
              { path: "leads/capture", element: <CaptureLeads /> },
            ],
          },
          {
            path: "marketing",
            children: [
              {
                path: "audience",
                children: [
                  {
                    path: "contacts",
                    children: [
                      { index: true, element: <ContactList /> },
                      { path: "add", element: <AddContact /> },
                    ],
                  },
                  { path: "segments", element: <Segments /> },
                ],
              },
              {
                path: "templates/whatsapp",
                element: <Navigate to="/whatsapp-campaign/templates" replace />,
              },
              {
                path: "settings/domains",
                children: [
                  { index: true, element: <DomainList /> },
                  { path: "new", element: <AddDomain /> },
                  { path: ":domainId", element: <DomainDetail /> },
                ],
              },
              {
                path: "campaigns/whatsapp",
                element: <Navigate to="/whatsapp-campaign" replace />,
              },
              {
                path: "campaigns/whatsapp/dashboard",
                element: <Navigate to="/whatsapp-campaign" replace />,
              },
              {
                path: "campaigns/whatsapp/campaigns",
                element: <Navigate to="/whatsapp-campaign/campaigns" replace />,
              },
            ],
          },
          { path: "marketing/templates/email", element: <TemplateList /> },
          { path: "email-campaigns", element: <EmailCampaigns /> },
          { path: "email-campaign-performance", element: <EmailCampaignPerformance /> },
          { path: "email-campaign-details", element: <EmailCampaignDetailsPage /> },
          {
            path: "whatsapp-campaign",
            children: [
              { index: true, element: <CampaignDashboard /> },
              { path: "dashboard", element: <CampaignDashboard /> },
              { path: "campaigns", element: <CampaignDashboard /> },
              { path: "templates", element: <CampaignDashboard initialTab="templates" /> },
              { path: "performance", element: <WhatsappPerformance /> },
              { path: "details", element: <CampaignDetailsPage /> },
              { path: "automated", element: <AutomatedCampaigns /> },
              { path: "automated/birthday", element: <BirthdayCampaigns /> },
              { path: "one-time", element: <OneTimeCampaigns /> },
              { path: "one-time/templates", element: <OneTimeCampaignTemplates /> },
            ],
          },
          { path: "conversations", element: <WhatsappPage /> },
          {
            path: "campaigns/email",
            children: [
              { index: true, element: <EmailCampaignPerformance /> },
              { path: "overview", element: <EmailCampaignPerformance /> },
              { path: "dashboard", element: <CampaignDashboard /> },
              { path: "performance", element: <EmailCampaignPerformance /> },
              { path: "details", element: <CampaignDetailsPage /> },
            ],
          },

          {
            path: "management",
            children: [{ path: "calendar", element: <ManagementCalendar /> }],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
])

export default AppRoutes
