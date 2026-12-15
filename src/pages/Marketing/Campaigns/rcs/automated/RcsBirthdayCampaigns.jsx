import { useLocation } from "react-router"
import RcsTemplatePicker from "../shared/components/RcsTemplatePicker"
import { RCS_AUTOMATED_TEMPLATES } from "../shared/rcsData"

export default function RcsBirthdayCampaigns() {
  const location = useLocation()
  const heading = location.state?.title || "Celebrate Birthdays — RCS Templates"

  return (
    <RcsTemplatePicker
      heading={heading}
      recommendedSubtitle="Always-on RCS rich cards and interactive carousels proven to boost repeat visits."
      templates={RCS_AUTOMATED_TEMPLATES}
      backTo="/rcs-campaign/automated"
      createTo="/rcs-campaign/automated/create"
      stateKey="rcsAutoTemplate"
    />
  )
}
