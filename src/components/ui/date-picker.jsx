import * as React from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react'

const ALL_DATE_RANGES = [
  'Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days',
  'This Month', 'Last Month', 'This Year', 'Custom Range',
]

const today = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

const addDays = (d, n) => {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1)
const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0)
const startOfYear = (d) => new Date(d.getFullYear(), 0, 1)
const endOfYear = (d) => new Date(d.getFullYear(), 11, 31)

const ordinal = (n) => {
  if (n > 3 && n < 21) return 'th'
  switch (n % 10) {
    case 1: return 'st'
    case 2: return 'nd'
    case 3: return 'rd'
    default: return 'th'
  }
}

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

export const DatePicker = ({
  handleDateChange,
  reset,
  width = '160px',
  visibleOptions = ALL_DATE_RANGES,
  disablePastDates = false,
}) => {
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false)
  const [showDatePicker, setShowDatePicker] = React.useState(false)
  const [currentMonth, setCurrentMonth] = React.useState(new Date())
  const [selectedRange, setSelectedRange] = React.useState('Today')
  const [startDate, setStartDate] = React.useState(null)
  const [endDate, setEndDate] = React.useState(null)
  const [hoverDate, setHoverDate] = React.useState(null)
  const [displayedRange, setDisplayedRange] = React.useState('Today')
  const [dropdownPos, setDropdownPos] = React.useState({ top: false, right: false })

  const dropdownRef = React.useRef(null)
  const buttonRef = React.useRef(null)
  const calendarRef = React.useRef(null)

  // The `handleDateChange` prop identity is unstable (callers usually pass an
  // inline function). Keep the latest one in a ref so our memoized callbacks and
  // effects below don't have to depend on it — without this, `handleSelectInternal`
  // changes every render, the reset effect re-runs every render, and its
  // setState calls (fresh Date objects) trigger another render → infinite loop.
  const handleDateChangeRef = React.useRef(handleDateChange)
  handleDateChangeRef.current = handleDateChange

  const dateRanges = ALL_DATE_RANGES.filter((r) => visibleOptions.includes(r))

  const resolveRange = React.useCallback((range) => {
    const t = today()
    switch (range) {
      case 'Today': return { start: t, end: t, filterType: null }
      case 'Yesterday': return { start: addDays(t, -1), end: addDays(t, -1), filterType: null }
      case 'Last 7 Days': return { start: addDays(t, -7), end: t, filterType: 1 }
      case 'Last 30 Days': return { start: addDays(t, -30), end: t, filterType: 2 }
      case 'This Month': return { start: startOfMonth(t), end: endOfMonth(t), filterType: 3 }
      case 'Last Month': {
        const lm = new Date(t.getFullYear(), t.getMonth() - 1, 1)
        return { start: startOfMonth(lm), end: endOfMonth(lm), filterType: 4 }
      }
      case 'This Year': return { start: startOfYear(t), end: endOfYear(t), filterType: 5 }
      default: return { start: null, end: null, filterType: null }
    }
  }, [])

  const handleSelectInternal = React.useCallback((range) => {
    if (range === 'Custom Range') {
      setShowDatePicker(true)
      setSelectedRange('Custom Range')
      return
    }
    setShowDatePicker(false)
    const { start, end, filterType } = resolveRange(range)
    setStartDate(start)
    setEndDate(end)
    setSelectedRange(range)
    setDisplayedRange(range)
    setIsCalendarOpen(false)
    handleDateChangeRef.current?.({ startDate: start, endDate: end, filterType })
  }, [resolveRange])

  // Clear the applied range without disabling the filter: empties the selection
  // and tells the parent to drop the date params (start/end become null).
  const handleClear = React.useCallback((e) => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    setStartDate(null)
    setEndDate(null)
    setSelectedRange('')
    setDisplayedRange('Select date range')
    setShowDatePicker(false)
    setIsCalendarOpen(false)
    handleDateChangeRef.current?.({ startDate: null, endDate: null, filterType: null })
  }, [])

  // Click outside
  React.useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsCalendarOpen(false)
        if (!startDate || !endDate) {
          setShowDatePicker(false)
          handleSelectInternal(displayedRange)
        }
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [displayedRange, endDate, handleSelectInternal, startDate])

  // Dropdown position
  React.useEffect(() => {
    if (!isCalendarOpen || !buttonRef.current || !calendarRef.current) return
    const calc = () => {
      const br = buttonRef.current.getBoundingClientRect()
      const cr = calendarRef.current.getBoundingClientRect()
      setDropdownPos({
        right: br.left + cr.width > window.innerWidth,
        top: br.bottom + cr.height > window.innerHeight,
      })
    }
    const t = setTimeout(calc, 0)
    window.addEventListener('resize', calc)
    return () => { clearTimeout(t); window.removeEventListener('resize', calc) }
  }, [isCalendarOpen, showDatePicker])

  // Auto-open calendar when only Custom Range is available
  React.useEffect(() => {
    if (isCalendarOpen && dateRanges.length === 1 && dateRanges[0] === 'Custom Range') {
      setShowDatePicker(true)
      setSelectedRange('Custom Range')
    }
  }, [isCalendarOpen, dateRanges])

  // Reset
  React.useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) handleSelectInternal('Last 30 Days')
    })
    return () => { cancelled = true }
  }, [handleSelectInternal, reset])

  const formatDisplayRange = () => {
    if (!startDate || !endDate) return 'Select date range'
    return `${startDate.getDate()}${ordinal(startDate.getDate())} ${startDate.toLocaleString('default', { month: 'short' })} to ${endDate.getDate()}${ordinal(endDate.getDate())} ${endDate.toLocaleString('default', { month: 'short' })}`
  }

  const getDaysInMonth = (date) => {
    const year = date.getFullYear(), month = date.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const total = new Date(year, month + 1, 0).getDate()
    const days = Array(firstDay).fill(null)
    for (let i = 1; i <= total; i++) days.push(new Date(year, month, i))
    return days
  }

  const isPastDate = (date) => disablePastDates && date < today()

  const handleDateClick = (date) => {
    if (isPastDate(date)) return
    if (!startDate || (startDate && endDate)) {
      setStartDate(date); setEndDate(null); setSelectedRange('Custom Range')
    } else {
      if (date < startDate) { setEndDate(startDate); setStartDate(date) }
      else setEndDate(date)
    }
  }

  const isDateInRange = (date) => {
    if (startDate && !endDate && hoverDate) {
      const s = new Date(Math.min(+startDate, +hoverDate))
      const e = new Date(Math.max(+startDate, +hoverDate))
      return date >= s && date <= e && !isPastDate(date)
    }
    if (!startDate || !endDate) return false
    return date >= startDate && date <= endDate
  }

  const handleApply = () => {
    setDisplayedRange(selectedRange === 'Custom Range' ? formatDisplayRange() : selectedRange)
    setIsCalendarOpen(false)
    setShowDatePicker(false)
    handleDateChangeRef.current?.({ startDate, endDate, filterType: 6 })
  }

  const handleCancel = () => {
    setIsCalendarOpen(false)
    setShowDatePicker(false)
    handleSelectInternal(displayedRange)
  }

  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  const hasActiveRange = Boolean(startDate && endDate)

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
        className="relative flex items-center gap-2 px-4 py-2 text-xs border rounded-lg hover:bg-gray-50 transition-colors"
        style={{ width, maxWidth: '100%' }}
      >
        <span className="flex-1 text-left truncate">
          {selectedRange === 'Custom Range' ? formatDisplayRange() : displayedRange}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {hasActiveRange && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date filter"
              onClick={handleClear}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClear(e) }}
              className="inline-flex size-4 items-center justify-center rounded-sm text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          {isCalendarOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {isCalendarOpen && (
        <div
          ref={calendarRef}
          className={[
            'absolute bg-white rounded-lg border z-[200]',
            dropdownPos.top ? 'bottom-full mb-1' : 'top-full mt-1',
            dropdownPos.right ? 'right-0' : 'left-0',
            showDatePicker ? 'w-[300px] md:w-[550px] max-w-[600px]' : 'w-40',
          ].join(' ')}
        >
          <div className="flex flex-col md:flex-row">
            {dateRanges.length > 0 && (
              <div className={`${showDatePicker ? 'w-full md:w-40' : 'w-full'} p-2 ${showDatePicker ? 'border-b md:border-b-0 md:border-r' : ''}`}>
                {dateRanges.map((range) => (
                  <button
                    key={range}
                    onClick={() => handleSelectInternal(range)}
                    className={`w-full px-3 py-2 text-left text-xs rounded hover:bg-gray-100 transition-colors ${selectedRange === range ? 'text-primary' : 'text-gray-700'}`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            )}

            {showDatePicker && (
              <div className="flex-1 p-2 overflow-x-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 min-w-[280px]">
                  {[0, 1].map((offset) => {
                    const monthDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset)
                    return (
                      <div key={offset} className="min-w-[140px]">
                        <div className="flex justify-between items-center mb-2">
                          {offset === 0 && (() => {
                            const isCurrentMonth = currentMonth.getFullYear() === new Date().getFullYear() && currentMonth.getMonth() === new Date().getMonth()
                            if (disablePastDates && isCurrentMonth) return <span className="w-6" />
                            return (
                              <button
                                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                            )
                          })()}
                          <span className="text-xs font-medium">
                            {monthDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                          </span>
                          {offset === 1 && (
                            <button
                              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                          {weekDays.map((d) => (
                            <div key={d} className="text-center text-xs font-medium text-gray-500 h-6 flex items-center justify-center">{d}</div>
                          ))}
                          {getDaysInMonth(monthDate).map((date, i) => {
                            const isSelected = date && ((startDate && isSameDay(date, startDate)) || (endDate && isSameDay(date, endDate)))
                            const isRangeDay = date && isDateInRange(date) && !isSelected
                            const isTodayDay = date && isSameDay(date, today())
                            const isPast = date && isPastDate(date)
                            return (
                              <button
                                key={i}
                                disabled={!date || isPast}
                                onClick={() => date && !isPast && handleDateClick(date)}
                                onMouseEnter={() => { if (startDate && !endDate && date && !isPast) setHoverDate(date) }}
                                onMouseLeave={() => setHoverDate(null)}
                                className={[
                                  'relative h-6 text-xs flex items-center justify-center transition-colors',
                                  !date ? 'invisible' : '',
                                  isPast ? 'text-gray-300 line-through cursor-not-allowed' : '',
                                  !isPast && isTodayDay ? 'text-primary font-semibold' : '',
                                  !isPast && isRangeDay ? 'bg-primary-light' : '',
                                  !isPast && isSelected ? 'bg-primary text-white hover:bg-primary-hover' : '',
                                  !isPast && !isSelected ? 'hover:bg-gray-100' : '',
                                  date && startDate && isSameDay(date, startDate) ? 'rounded-l' : '',
                                  date && endDate && isSameDay(date, endDate) ? 'rounded-r' : '',
                                ].join(' ')}
                              >
                                {date?.getDate()}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-2 pt-2 border-t flex flex-col md:flex-row justify-between items-center gap-2">
                  <div className="text-xs text-gray-600">
                    {startDate && endDate ? `${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}` : ''}
                  </div>
                  <div className="space-x-2 flex">
                    <button onClick={handleCancel} className="px-4 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors">Cancel</button>
                    <button onClick={handleApply} className="px-4 py-2 text-xs bg-primary text-white rounded hover:bg-primary-hover transition-colors">Apply</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default DatePicker
