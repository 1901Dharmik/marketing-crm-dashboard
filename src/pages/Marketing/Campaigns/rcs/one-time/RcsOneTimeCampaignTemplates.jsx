import { useLocation } from "react-router"
import RcsTemplatePicker from "../shared/components/RcsTemplatePicker"
import { RCS_ONE_TIME_TEMPLATES } from "../shared/rcsData"

export default function RcsOneTimeCampaignTemplates() {
  const location = useLocation()
  const heading = location.state?.title || "One-Time RCS Campaign Templates"

  return (
    <RcsTemplatePicker
      heading={heading}
      recommendedSubtitle="High-converting verified RCS rich cards & carousels curated for one-time broadcasts."
      templates={RCS_ONE_TIME_TEMPLATES}
      backTo="/rcs-campaign/one-time"
      createTo="/rcs-campaign/one-time/create"
      stateKey="rcsTemplate"
    />
  )
}
