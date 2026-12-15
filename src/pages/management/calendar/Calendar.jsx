import { useState, useRef, useMemo, useEffect } from "react";
import { format } from "date-fns";
import { useNavigate } from "react-router";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  CircleCheck,
  Clock,
} from "lucide-react";
import "./Calendar.css";
import CalendarSidebar from "./CalendarSidebar";
import Dropdown from "@/components/shared/Dropdown";
import { useIndianHolidays } from "@/services/holidays";
import { GoogleCalendarLogo } from "@/icons/icons"

// DUMMY IMPLEMENTATIONS FOR NOW
const getAdProviderLogo = (name, size = 14) => {
  const normalizedName = name?.toLowerCase() || "";
  if (normalizedName.includes("google")) {
    return <span className="icon-[logos--google-ads]" style={{ fontSize: size }} />;
  }
  if (normalizedName.includes("meta") || normalizedName.includes("facebook")) {
    return <span className="icon-[logos--meta-icon]" style={{ fontSize: size }} />;
  }
  return <div className="bg-primary rounded-full" style={{ width: size, height: size }} />;
};
const useCalendar = () => ({
  events: [],
  isLoadingEvents: false,
  setCurrentMonth: () => { },
  setSelectedChannel: () => { },
  removeEvent: () => { }
});
const getGoogleCalendarAuthUrl = async () => ({ data: { url: "" } });
const syncGoogleCalendarEvents = async () => { };
const ToastError = (msg) => console.error(msg);
import CalendarSkeleton from "./CalendarSkeleton";
import Cookies from "js-cookie";

const Calendar = () => {
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedChannel, setSelectedChannel] = useState("All Channels");
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isSyncingGoogle, setIsSyncingGoogle] = useState(false);
  const userId = Cookies.get("userid");

  const { data: holidays = [] } = useIndianHolidays(currentDate.getFullYear());

  useEffect(() => {
    const checkOutlet = () => {
      const outletId = sessionStorage.getItem("current_outlet_id");
      if (outletId === "0") {
        navigate("/performance", { replace: true });
      }
    };
    checkOutlet();
    const handleStorageChange = (event) => {
      if (event.key === "outlet_id") {
        checkOutlet();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    const interval = setInterval(checkOutlet, 500);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [navigate]);

  const {
    events,
    isLoadingEvents,
    setCurrentMonth: setHookCurrentMonth,
    setSelectedChannel: setHookSelectedChannel,
    removeEvent,
  } = useCalendar();

  const viewOptions = ["Month-wise"];
  const channelOptions = [
    "All Channels",
    "Meta",
    "Swiggy Dineout",
    "District by Zomato",
    "WhatsApp",
    "Zomato",
  ];
  const createOptions = ["Ad", "Campaign"];

  const today = new Date();

  // Handle date navigation
  const handlePrev = () => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.prev();
    const newDate = calendarApi.getDate();
    setCurrentDate(newDate);
    setHookCurrentMonth(format(newDate, "yyyy-MM-dd"));
  };

  const handleNext = () => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.next();
    const newDate = calendarApi.getDate();
    setCurrentDate(newDate);
    setHookCurrentMonth(format(newDate, "yyyy-MM-dd"));
  };

  const handleToday = () => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.today();
    const newDate = new Date();
    setCurrentDate(newDate);
    setHookCurrentMonth(format(newDate, "yyyy-MM-dd"));
  };

  // Handle date click to open sidebar
  const handleDateClick = (info) => {
    setSelectedDate(info.dateStr);
    setShowSidebar(true);
  };

  // Map UI channel selection to API format
  const mapChannelToApi = (channel) => {
    const channelMap = {
      "All Channels": "all_channels",
      Meta: "meta",
      Zomato: "zomato",
      "Swiggy Dineout": "swiggy_dineout",
      "District by Zomato": "district_by_zomato",
      WhatsApp: "whatsapp",
    };
    return channelMap[channel] || "all_channels";
  };

  // Handle channel selection
  const handleChannelSelect = (channel) => {
    setSelectedChannel(channel);
    setHookSelectedChannel(mapChannelToApi(channel));
  };

  // Filter events by selected channel
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (selectedChannel === "All Channels") return true;
      if (selectedChannel === "WhatsApp") {
        return event.eventType === "campaign";
      }
      return (
        event.channels &&
        event.channels.some(
          (ch) =>
            ch.toLowerCase() === selectedChannel.toLowerCase() ||
            (selectedChannel === "Meta" && ch.toLowerCase().includes("meta"))
        )
      );
    });
  }, [events, selectedChannel]);

  const monthlyBudget = useMemo(() => {
    return filteredEvents.reduce((total, event) => {
      return total + (event.amount || event.budget || 0);
    }, 0);
  }, [filteredEvents]);

  // Get events for a specific date
  const getDateEvents = (dateStr) => {
    return filteredEvents.filter((e) => e.date === dateStr);
  };

  // Get date summary with proper status determination
  const getDateSummary = (dateStr) => {
    const dateEvents = getDateEvents(dateStr);

    // Separate ads and campaigns from events
    const adsEvents = dateEvents.filter(
      (e) => e.eventType === "ads" || !e.eventType
    );
    const campaignEvents = dateEvents.filter((e) => e.eventType === "campaign");

    const todayStr = format(today, "yyyy-MM-dd");
    const isPast = dateStr < todayStr;
    const isToday = dateStr === todayStr;
    const isFuture = dateStr > todayStr;

    // Filter ads by actual event type
    const completedEvents = adsEvents.filter((e) => e.type === "completed");
    const runningEvents = adsEvents.filter((e) => e.type === "running");
    const scheduledEvents = adsEvents.filter((e) => e.type === "scheduled");

    // Campaign status counts (from both API and sample data)
    const allCampaigns = [...campaignEvents];
    const completedCampaigns = allCampaigns.filter(
      (c) => String(c.status || c.type || "").toLowerCase() === "completed"
    );
    const runningCampaigns = allCampaigns.filter(
      (c) => String(c.status || c.type || "").toLowerCase() === "running"
    );
    const scheduledCampaigns = allCampaigns.filter(
      (c) => String(c.status || c.type || "").toLowerCase() === "scheduled"
    );
    const automatedCampaigns = allCampaigns.filter(
      (c) =>
        String(c.status || c.type || "").toLowerCase() === "automated campaign"
    );

    // Get all unique channels from ads only (not campaigns)
    const allChannels = new Set();
    [...completedEvents, ...runningEvents, ...scheduledEvents].forEach((e) => {
      if (e.channels) {
        e.channels.forEach((ch) => allChannels.add(ch));
      }
    });

    // Add WhatsApp icon if there are campaigns from API
    if (campaignEvents.length > 0) {
      allChannels.add("WhatsApp");
    }

    return {
      isPast,
      isToday,
      isFuture,
      completed: completedEvents.length + completedCampaigns.length,
      running: runningEvents.length,
      scheduled: scheduledEvents.length + scheduledCampaigns.length,
      channels: Array.from(allChannels),
      hasEvents: dateEvents.length > 0,
      campaigns: {
        total: allCampaigns.length,
        completed: completedCampaigns.length,
        running: runningCampaigns.length,
        scheduled: scheduledCampaigns.length,
        automated: automatedCampaigns.length,
      },
    };
  };

  // Normalize channel name for logo display
  const normalizeChannelName = (channel) => {
    if (!channel) return channel;
    const normalized = channel.toLowerCase();

    if (
      normalized.includes("meta") ||
      normalized.includes("facebook") ||
      normalized.includes("instagram")
    ) {
      return "Meta (Facebook & Instagram)";
    }

    const channelMap = {
      "google ads": "Google Ads",
      zomato: "Zomato",
      "swiggy dineout": "Swiggy Dineout",
      "district by zomato": "District by Zomato",
      whatsapp: "WhatsApp",
    };

    return channelMap[normalized] || channel;
  };

  const openGoogleAuthPopup = async () => {
    const { data } = await getGoogleCalendarAuthUrl();

    if (data?.alreadyConnected) {
      return true;
    }

    const popup = window.open(
      data.url,
      "googleCalendarAuth",
      "width=500,height=600"
    );

    if (!popup) {
      ToastError("Popup blocked. Please allow popups.");
      return false;
    }

    return new Promise((resolve) => {
      let resolved = false;

      const messageListener = (event) => {
        if (event.data?.type === "GOOGLE_CALENDAR_AUTH") {
          resolved = true;
          cleanup();

          if (event.data.status === "success") {
            resolve(true);
          } else {
            resolve(false);
          }
        }
      };

      const cleanup = () => {
        window.removeEventListener("message", messageListener);
        clearInterval(timer);
      };

      window.addEventListener("message", messageListener);

      const timer = setInterval(() => {
        if (popup.closed && !resolved) {
          cleanup();
          resolve(false);
        }
      }, 500);
    });
  };

  // Sync with Google Calendar
  const handleSyncGoogleCalendar = async () => {
    try {
      setIsSyncingGoogle(true);
      const authorized = await openGoogleAuthPopup();
      if (!authorized) return;

      await syncGoogleCalendarEvents();
    } catch (error) {
      console.error("Error syncing with Google Calendar:", error);
    } finally {
      setIsSyncingGoogle(false);
    }
  };

  // Handle create dropdown option selection
  const handleCreateOption = (option) => {
    if (option === "Ad") {
      navigate("/ads");
    } else if (option === "Campaign") {
      navigate("/campaigns");
    }
  };

  const calendarKey = useMemo(() => {
    return `${format(currentDate, "yyyy-MM")}-${events.length
      }-${selectedChannel}`;
  }, [currentDate, events.length, selectedChannel]);

  // Custom day cell content renderer
  const renderDayCellContent = (info) => {
    const dateStr = format(info.date, "yyyy-MM-dd");
    const summary = getDateSummary(dateStr);
    const canAdd = summary.isToday || summary.isFuture;
    const hasNoEvents = !summary.hasEvents;
    const showCenteredPlus = canAdd && hasNoEvents;
    const holiday = holidays.find(h => h.date === dateStr);

    return (
      <div className={`fc-daygrid-day-custom ${holiday ? 'bg-green-50' : ''}`}>
        <div className="calendar-day-header">
          <span
            className={`calendar-day-number ${summary.isToday ? "today-number" : ""
              }`}
          >
            {info.dayNumberText}
          </span>
          {canAdd && !showCenteredPlus && (
            <button
              className="calendar-add-button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedDate(dateStr);
                setShowSidebar(true);
              }}
            >
              <Plus size={16} />
            </button>
          )}
        </div>

        <div className="calendar-day-content">
          {showCenteredPlus ? (
            <div className="calendar-centered-plus">
              <button
                className="calendar-centered-plus-button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDate(dateStr);
                  setShowSidebar(true);
                }}
              >
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <>
              {/* Show "X Completed" badge in green for completed ads */}
              {summary.completed > 0 && (
                <div
                  className="calendar-action-badge leads-badge"
                  style={{ display: "flex", alignItems: "center", gap: "4px" }}
                >
                  <CircleCheck size={12} style={{ flexShrink: 0 }} />
                  <span>{summary.completed} Completed</span>
                </div>
              )}

              {/* Show "X Running" badge for running ads (regardless of date) */}
              {summary.running > 0 && (
                <div className="calendar-action-badge running-badge">
                  <Clock size={12} />
                  {summary.running} Running
                </div>
              )}

              {/* Show "X Scheduled" badge for scheduled ads (regardless of date) */}
              {summary.scheduled > 0 && (
                <div className="calendar-action-badge scheduled-badge">
                  <CalendarIcon size={12} />
                  {summary.scheduled} Scheduled
                </div>
              )}

              {/* Channel icons at the bottom */}
              {summary.channels.length > 0 && (
                <div className="calendar-channels">
                  {summary.channels.map((channel, idx) => (
                    <div key={idx} className="calendar-channel-icon">
                      {getAdProviderLogo(normalizeChannelName(channel), 14)}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {holiday && (
            <div className="mt-auto pt-1 w-full">
              <span className="text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded truncate font-medium block text-center">
                {holiday.title}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };



  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Header Section */}
      <div className="p-4 pb-0 flex-shrink-0 z-10 bg-background">
        <div className="mb-4">
        <div className="flex items-start justify-between mb-2 border-b border-border pb-2">
          <div>
            <h1 className="text-xl font-semibold text-foreground mb-1">Calendar</h1>
          </div>
          <div className="flex items-center gap-3">
            {userId === "hmK2e60JM5+FIglrVohLB4NHmM9G6YOGNXyjmS/dLj6cein4vo/5PISIRMfeWHqB" && (
              <button
                onClick={handleSyncGoogleCalendar}
                disabled={isSyncingGoogle}
                className="flex items-center gap-2 px-4 py-[9px] border border-gray-300 rounded-lg text-xs font-medium text-foreground hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <GoogleCalendarLogo />
                {isSyncingGoogle ? "Syncing..." : "Sync Google Calendar"}
              </button>
            )}
            <Dropdown
              options={viewOptions}
              selectedOption="Month-wise"
              onSelect={() => { }}
              placeholder="Month-wise"
              width="w-40"
            />
            <Dropdown
              options={channelOptions}
              selectedOption={selectedChannel}
              onSelect={handleChannelSelect}
              placeholder="All Channels"
              width="w-40"
            />
            <Dropdown
              options={createOptions}
              selectedOption={null}
              onSelect={handleCreateOption}
              placeholder="Create New"
              width="w-auto"
              buttonClassName="flex items-center justify-between gap-2 rounded-lg px-3 py-2 bg-primary text-xs text-white hover:bg-primary/90 transition-colors whitespace-nowrap min-h-0 h-[36px] border-0"
              icon={<Plus size={16} className="text-white" />}
            />
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <p className="text-base font-semibold text-black">
            Monthly Budget: ₹{monthlyBudget.toLocaleString("en-IN")}
          </p>

          <p className="text-sm text-muted-foreground">
            {format(currentDate, "dd MMMM, yyyy")}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handleToday}
              className="px-4 py-[9px] border border-gray-300 rounded-lg text-xs font-medium text-black hover:bg-gray-50 transition-colors"
            >
              Today
            </button>
            <button
              onClick={handlePrev}
              className="p-[10px] border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center justify-center gap-2 px-4 py-[9px] border border-gray-300 rounded-lg min-w-[160px]">
              <CalendarIcon size={16} className="text-muted-foreground" />
              <span className="text-xs font-medium text-black">
                {format(currentDate, "MMMM, yyyy")}
              </span>
            </div>
            <button
              onClick={handleNext}
              className="p-[10px] border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-4 pb-4">
        {isLoadingEvents ? (
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mt-4">
            <CalendarSkeleton />
          </div>
        ) : (
          <>
            {/* FullCalendar */}
            <div className="bg-white pb-2">
              <FullCalendar
                key={calendarKey}
                ref={calendarRef}
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                initialDate={currentDate}
                headerToolbar={false}
                height="auto"
                events={[]} // We handle events via custom rendering
                dateClick={handleDateClick}
                dayCellContent={renderDayCellContent}
                dayHeaderFormat={{ weekday: "long" }}
                firstDay={0} // Sunday
                fixedWeekCount={true}
                showNonCurrentDates={true}
                dayMaxEvents={false}
                editable={false}
                selectable={false}
              />
            </div>

            {/* Calendar Sidebar */}
            <CalendarSidebar
              isOpen={showSidebar}
              onClose={() => {
                setShowSidebar(false);
                setSelectedDate(null);
              }}
              selectedDate={selectedDate}
              events={filteredEvents}
              canCreateAds={
                selectedDate ? selectedDate >= format(today, "yyyy-MM-dd") : false
              }
              onProjectDeleted={removeEvent}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Calendar;
