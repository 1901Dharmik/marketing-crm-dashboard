import { useMemo } from "react"

function getIndianHolidaysForYear(year) {
  return [
    { date: `${year}-01-01`, title: "New Year's Day" },
    { date: `${year}-01-14`, title: "Makar Sankranti / Pongal" },
    { date: `${year}-01-26`, title: "Republic Day" },
    { date: `${year}-03-04`, title: "Holi" },
    { date: `${year}-03-21`, title: "Eid-ul-Fitr" },
    { date: `${year}-04-14`, title: "Baisakhi / Ambedkar Jayanti" },
    { date: `${year}-08-15`, title: "Independence Day" },
    { date: `${year}-08-28`, title: "Raksha Bandhan" },
    { date: `${year}-09-14`, title: "Ganesh Chaturthi" },
    { date: `${year}-10-02`, title: "Gandhi Jayanti" },
    { date: `${year}-10-20`, title: "Dussehra" },
    { date: `${year}-11-08`, title: "Diwali" },
    { date: `${year}-12-25`, title: "Christmas" },
    { date: `${year}-12-31`, title: "New Year's Eve" },
  ]
}

export const useIndianHolidays = (year = new Date().getFullYear()) => {
  const data = useMemo(() => getIndianHolidaysForYear(year), [year])
  return { data, isLoading: false, error: null }
}
