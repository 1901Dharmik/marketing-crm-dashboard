import { useMemo, useState } from "react"
import { format } from "date-fns"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Mail,
  MessageSquare,
  Plus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import Dropdown from "@/components/shared/Dropdown"
import { useIndianHolidays } from "@/services/holidays"
import CalendarSidebar from "./CalendarSidebar"
import { useCalendarStore } from "./useCalendarStore"
import {
  buildMonthGridDays,
  buildWeekGridDays,
  CALENDAR_CHANNELS,
  calculateVisibleBudget,
  filterCalendarEvents,
  formatPeriodLabel,
  stepCalendarDate,
  summarizeDateEvents,
  toDateKey,
  WEEKDAY_NAMES,
} from "./calendarUtils"

const VIEW_OPTIONS = ["Month-wise", "Week-wise"]
const CREATE_OPTIONS = [
  "Quick Schedule Event",
  "RCS Campaign",
  "WhatsApp Campaign",
  "Email Campaign",
]

function ChannelChip({ channel }) {
  const norm = String(channel || "").toLowerCase()
  if (norm.includes("rcs")) {
    return (
      <span
        title="RCS"
        className="inline-flex size-5 items-center justify-center rounded-md bg-primary-light text-primary"
      >
        <MessageSquare className="size-3" />
      </span>
    )
  }
  if (norm.includes("whatsapp")) {
    return (
      <span
        title="WhatsApp"
        className="inline-flex size-5 items-center justify-center rounded-md bg-[#ECFDF3]"
      >
        <span className="icon-[logos--whatsapp-icon] text-xs" />
      </span>
    )
  }
  if (norm.includes("email")) {
    return (
      <span
        title="Email"
        className="inline-flex size-5 items-center justify-center rounded-md bg-[#F4F3FF] text-[#5925DC]"
      >
        <Mail className="size-3" />
      </span>
    )
  }
  if (norm.includes("google")) {
    return (
      <span
        title="Google Ads"
        className="inline-flex size-5 items-center justify-center rounded-md bg-secondary"
      >
        <span className="icon-[logos--google-ads] text-xs" />
      </span>
    )
  }
  if (norm.includes("meta") || norm.includes("facebook")) {
    return (
      <span
        title="Meta Ads"
        className="inline-flex size-5 items-center justify-center rounded-md bg-[#EFF8FF]"
      >
        <span className="icon-[logos--meta-icon] text-xs" />
      </span>
    )
  }
  if (norm.includes("zomato")) {
    return (
      <span
        title="Zomato"
        className="inline-flex size-5 items-center justify-center rounded-md bg-[#E23744] text-[9px] font-bold text-white"
      >
        Z
      </span>
    )
  }
  if (norm.includes("swiggy")) {
    return (
      <span
        title="Swiggy Dineout"
        className="inline-flex size-5 items-center justify-center rounded-md bg-[#FC8019] text-[9px] font-bold text-white"
      >
        S
      </span>
    )
  }
  return (
    <span
      title={channel}
      className="inline-flex size-5 items-center justify-center rounded-md bg-primary text-[9px] font-bold text-white"
    >
      {String(channel || "?").slice(0, 1).toUpperCase()}
    </span>
  )
}

export default function Calendar() {
  const navigate = useNavigate()
  const { events, addEvent, removeEvent } = useCalendarStore()

  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [viewMode, setViewMode] = useState("Month-wise")
  const [selectedChannel, setSelectedChannel] = useState("All Channels")
  const [showSidebar, setShowSidebar] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)

  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [draft, setDraft] = useState({
    title: "",
    date: toDateKey(new Date()),
    eventType: "campaign",
    channel: "RCS",
    type: "scheduled",
    amount: "1500",
    messages_sent: "2500",
  })

  const { data: holidays = [] } = useIndianHolidays(currentDate.getFullYear())

  const todayStr = toDateKey(new Date())

  const filteredEvents = useMemo(
    () => filterCalendarEvents(events, selectedChannel),
    [events, selectedChannel]
  )

  const visibleBudget = useMemo(
    () => calculateVisibleBudget(filteredEvents, currentDate, viewMode),
    [filteredEvents, currentDate, viewMode]
  )

  const gridDays = useMemo(() => {
    const now = new Date()
    return viewMode === "Week-wise"
      ? buildWeekGridDays(currentDate, now)
      : buildMonthGridDays(currentDate, now)
  }, [currentDate, viewMode])

  const holidaysByDate = useMemo(() => {
    const map = new Map()
    holidays.forEach((h) => {
      if (h?.date) map.set(h.date, h)
    })
    return map
  }, [holidays])

  const handlePrev = () => setCurrentDate((d) => stepCalendarDate(d, viewMode, -1))
  const handleNext = () => setCurrentDate((d) => stepCalendarDate(d, viewMode, 1))
  const handleToday = () => setCurrentDate(new Date())

  const openQuickSchedule = (dateKey, defaultType = "campaign") => {
    const targetDate = dateKey || todayStr
    setDraft({
      title: "",
      date: targetDate,
      eventType: defaultType,
      channel: defaultType === "ads" ? "Meta" : "RCS",
      type: targetDate === todayStr ? "running" : "scheduled",
      amount: defaultType === "ads" ? "5000" : "1500",
      messages_sent: "2500",
    })
    setScheduleOpen(true)
  }

  const handleCreateOption = (option) => {
    if (option === "Quick Schedule Event") {
      openQuickSchedule(todayStr, "campaign")
      return
    }
    if (option === "RCS Campaign") {
      navigate("/rcs-campaign/one-time")
      return
    }
    if (option === "WhatsApp Campaign") {
      navigate("/whatsapp-campaign/one-time")
      return
    }
    if (option === "Email Campaign") {
      navigate("/email-campaigns")
    }
  }

  const handleSaveSchedule = (e) => {
    e.preventDefault()
    if (!draft.title.trim()) {
      toast.error("Please enter an event title.")
      return
    }
    const isCampaign = draft.eventType === "campaign"
    addEvent({
      title: draft.title.trim(),
      date: draft.date,
      eventType: draft.eventType,
      type: draft.type,
      channel: draft.channel,
      channels: [draft.channel],
      amount: Math.max(0, Number(draft.amount) || 0),
      messages_sent: isCampaign ? Math.max(0, Number(draft.messages_sent) || 0) : 0,
      readRate: draft.type === "running" && isCampaign ? 78.5 : 0,
    })
    toast.success(`Scheduled "${draft.title.trim()}" on ${draft.date}.`)
    setScheduleOpen(false)
  }

  const openDaySidebar = (dateStr) => {
    setSelectedDate(dateStr)
    setShowSidebar(true)
  }

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Header Section */}
      <div className="p-4 pb-3 shrink-0 z-10 bg-background">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Calendar</h1>
            <p className="text-xs text-neutral-content mt-0.5">
              Plan RCS, WhatsApp, Email campaigns and multi-channel ads across your marketing schedule.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Dropdown
              options={VIEW_OPTIONS}
              selectedOption={viewMode}
              onSelect={setViewMode}
              placeholder="Month-wise"
              width="w-36"
            />
            <Dropdown
              options={CALENDAR_CHANNELS}
              selectedOption={selectedChannel}
              onSelect={setSelectedChannel}
              placeholder="All Channels"
              width="w-40"
            />
            <Dropdown
              options={CREATE_OPTIONS}
              selectedOption={null}
              onSelect={handleCreateOption}
              placeholder="Create New"
              width="w-auto"
              buttonClassName="flex items-center justify-between gap-2 rounded-lg px-3 py-2 bg-primary text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap min-h-0 h-[36px] border-0"
              icon={<Plus size={15} className="text-primary-foreground" />}
            />
          </div>
        </div>

        {/* Period Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3.5">
          <div className="flex items-center gap-4">
            <p className="text-sm font-semibold text-foreground tabular-nums">
              {viewMode === "Week-wise" ? "Weekly Budget:" : "Monthly Budget:"}{" "}
              <span className="text-primary">₹{visibleBudget.toLocaleString("en-IN")}</span>
            </p>
            <span className="hidden sm:inline text-xs text-neutral-content">
              {format(currentDate, "dd MMMM, yyyy")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="h-9 px-3.5 text-xs font-medium"
            >
              Today
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Previous period"
              onClick={handlePrev}
              className="h-9 w-9"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <div className="flex items-center justify-center gap-2 h-9 px-4 border border-border rounded-lg bg-card min-w-[176px]">
              <CalendarIcon className="size-4 text-neutral-content" />
              <span className="text-xs font-semibold text-foreground">
                {formatPeriodLabel(currentDate, viewMode)}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Next period"
              onClick={handleNext}
              className="h-9 w-9"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Custom Native Calendar Grid (Zero FullCalendar) */}
      <div className="flex-1 overflow-auto px-4 pb-5">
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-border bg-neutral-background">
            {WEEKDAY_NAMES.map((day) => (
              <div
                key={day}
                className="px-3 py-2.5 text-xs font-semibold text-neutral-content border-r border-border last:border-r-0 truncate"
              >
                <span className="hidden md:inline">{day}</span>
                <span className="md:hidden">{day.slice(0, 3)}</span>
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div
            className={`grid grid-cols-7 ${
              viewMode === "Week-wise" ? "min-h-[480px]" : ""
            }`}
          >
            {gridDays.map((cell, idx) => {
              const summary = summarizeDateEvents(filteredEvents, cell.dateStr, todayStr)
              const canAdd = cell.isToday || cell.isFuture
              const holiday = holidaysByDate.get(cell.dateStr)
              const isLastInRow = (idx + 1) % 7 === 0

              return (
                <div
                  key={cell.dateStr}
                  role="button"
                  tabIndex={0}
                  onClick={() => openDaySidebar(cell.dateStr)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      openDaySidebar(cell.dateStr)
                    }
                  }}
                  className={`group relative flex flex-col border-b border-border ${
                    isLastInRow ? "" : "border-r"
                  } ${
                    viewMode === "Week-wise" ? "min-h-[480px]" : "min-h-[126px]"
                  } p-2.5 text-left transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                    holiday
                      ? "bg-[#F0FDF4]/70 hover:bg-[#DCFCE7]/50"
                      : !cell.isCurrentMonth
                        ? "bg-neutral-background/60 text-neutral-sub-content hover:bg-neutral-background"
                        : "bg-card hover:bg-neutral-background/50"
                  }`}
                >
                  {/* Day Number + Add Button */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`inline-flex items-center justify-center text-xs font-semibold tabular-nums ${
                        cell.isToday
                          ? "size-6 rounded-full bg-primary text-primary-foreground"
                          : cell.isCurrentMonth
                            ? "text-foreground"
                            : "text-neutral-sub-content"
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {canAdd && (
                      <button
                        type="button"
                        aria-label={`Schedule event on ${cell.dateStr}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          openQuickSchedule(cell.dateStr, "campaign")
                        }}
                        className="flex size-6 items-center justify-center rounded-md border border-border bg-card text-neutral-content opacity-0 group-hover:opacity-100 focus:opacity-100 hover:border-primary hover:text-primary transition-all cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Body Content */}
                  {viewMode === "Week-wise" ? (
                    <div className="flex-1 space-y-2 overflow-y-auto">
                      {summary.items.length === 0 ? (
                        <p className="text-[11px] text-neutral-sub-content pt-2">
                          {canAdd ? "Click to schedule" : "No events"}
                        </p>
                      ) : (
                        summary.items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-border bg-background p-2 shadow-2xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <ChannelChip channel={item.channel || item.channels?.[0]} />
                              <span
                                className={`text-[10px] font-semibold capitalize px-1.5 py-0.5 rounded-full ${
                                  item.type === "completed"
                                    ? "bg-success-bg text-success-content"
                                    : item.type === "running"
                                      ? "bg-prediction-bg text-prediction-content"
                                      : "bg-warning-bg text-warning-header"
                                }`}
                              >
                                {item.type}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-foreground line-clamp-2 leading-4">
                              {item.title}
                            </p>
                            {item.amount > 0 && (
                              <p className="text-[11px] text-neutral-content tabular-nums">
                                ₹{item.amount.toLocaleString("en-IN")}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col gap-1.5">
                      {summary.completed > 0 && (
                        <div className="inline-flex items-center gap-1 rounded-md bg-success-bg px-2 py-0.5 text-[11px] font-medium text-success-content w-fit">
                          <CircleCheck className="size-3 shrink-0" />
                          <span>{summary.completed} Completed</span>
                        </div>
                      )}
                      {summary.running > 0 && (
                        <div className="inline-flex items-center gap-1 rounded-md bg-prediction-bg px-2 py-0.5 text-[11px] font-medium text-prediction-content w-fit">
                          <Clock className="size-3 shrink-0" />
                          <span>{summary.running} Running</span>
                        </div>
                      )}
                      {summary.scheduled > 0 && (
                        <div className="inline-flex items-center gap-1 rounded-md bg-warning-bg px-2 py-0.5 text-[11px] font-medium text-warning-header w-fit">
                          <CalendarIcon className="size-3 shrink-0" />
                          <span>{summary.scheduled} Scheduled</span>
                        </div>
                      )}

                      {summary.channels.length > 0 && (
                        <div className="mt-auto flex flex-wrap items-center gap-1 pt-1">
                          {summary.channels.slice(0, 4).map((ch) => (
                            <ChannelChip key={ch} channel={ch} />
                          ))}
                          {summary.channels.length > 4 && (
                            <span className="text-[10px] font-medium text-neutral-content">
                              +{summary.channels.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Indian Holiday Tag */}
                  {holiday && (
                    <div className="mt-1.5 pt-1 border-t border-success-content/15">
                      <span className="block truncate rounded bg-success-content px-1.5 py-0.5 text-center text-[10px] font-medium text-white">
                        {holiday.title}
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Day Detail Sidebar */}
      <CalendarSidebar
        isOpen={showSidebar}
        onClose={() => {
          setShowSidebar(false)
          setSelectedDate(null)
        }}
        selectedDate={selectedDate}
        events={filteredEvents}
        onProjectDeleted={removeEvent}
        onQuickSchedule={(dateKey, type) => {
          setShowSidebar(false)
          openQuickSchedule(dateKey, type)
        }}
      />

      {/* Quick Schedule Event Dialog */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <form onSubmit={handleSaveSchedule}>
            <DialogHeader>
              <DialogTitle>Schedule Marketing Event</DialogTitle>
              <DialogDescription>
                Add a campaign or advertisement directly to your management calendar.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="cal-title">Title</Label>
                <Input
                  id="cal-title"
                  placeholder="e.g. Weekend RCS Carousel Drop"
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cal-date">Date</Label>
                  <Input
                    id="cal-date"
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Event Type</Label>
                  <Select
                    value={draft.eventType}
                    onValueChange={(val) =>
                      setDraft((d) => ({
                        ...d,
                        eventType: val,
                        channel: val === "ads" ? "Meta" : "RCS",
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="campaign">Campaign</SelectItem>
                      <SelectItem value="ads">Advertisement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Channel</Label>
                  <Select
                    value={draft.channel}
                    onValueChange={(val) => setDraft((d) => ({ ...d, channel: val }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CALENDAR_CHANNELS.filter((c) => c !== "All Channels").map((ch) => (
                        <SelectItem key={ch} value={ch}>
                          {ch}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cal-budget">Budget (₹)</Label>
                  <Input
                    id="cal-budget"
                    type="number"
                    min="0"
                    value={draft.amount}
                    onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
                  />
                </div>
              </div>

              {draft.eventType === "campaign" && (
                <div className="space-y-1.5">
                  <Label htmlFor="cal-audience">Estimated Audience Size</Label>
                  <Input
                    id="cal-audience"
                    type="number"
                    min="0"
                    value={draft.messages_sent}
                    onChange={(e) => setDraft((d) => ({ ...d, messages_sent: e.target.value }))}
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setScheduleOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save to Calendar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
