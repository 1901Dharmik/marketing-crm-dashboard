import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import DrawerNotifications from "./drawer-notifications"
import ScoreDashboardSheet from "./score-dashboard-sheet"

export default function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 transition-[width,height] ease-linear border-b">
      <div className="flex w-full items-center justify-between gap-0 px-2">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="h-7 w-auto object-contain" />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" className="relative">
            <i className="icon-[solar--plug-circle-linear] text-xl"></i>
            <span className="sr-only">Channels</span>
          </Button>

          <DrawerNotifications />

          <div className="text-[8px] font-semibold text-black bg-[#ECFDF3] py-1 px-2 rounded-md flex items-center gap-2">
            <i className="icon-[solar--wallet-money-bold-duotone] text-2xl text-green-500"></i>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#212121]">
                Today Score:{" "}
                <span className="text-xs font-semibold text-[#039855]">1,250.00</span>
              </span>
              <div className="flex items-center gap-1">
                <CheckCircle size={10} color="#646464" />
                <span className="text-[10px] font-normal text-[#646464]">Target : 120000</span>
              </div>
            </div>
            <ScoreDashboardSheet />
          </div>
        </div>
      </div>
    </header>
  )
}
