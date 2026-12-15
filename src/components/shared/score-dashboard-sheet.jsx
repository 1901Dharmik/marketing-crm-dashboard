import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export default function ScoreDashboardSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="w-20 cursor-pointer animate-pulse hover:animate-none">
          View All
        </Button>
      </SheetTrigger>
      <SheetContent className="h-dvh w-full max-w-[96vw]! gap-0 overflow-hidden p-0 sm:max-w-6xl!">
        <SheetHeader className="shrink-0 border-b px-5 py-4 pr-14">
          <SheetTitle className="text-lg font-semibold">Daily Leads Scoreboard</SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Sales performance by lead source with live totals.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground p-8">
          No data available
        </div>
      </SheetContent>
    </Sheet>
  )
}
