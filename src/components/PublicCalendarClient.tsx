'use client'

import { useMemo, useState } from 'react'
import {
  Calendar as CalendarIcon,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  X,
} from 'lucide-react'


function renderClickableLocation(location: string) {
  const trimmed = location.trim()
  const isUrl = /^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed)
  const href = isUrl
    ? /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#642D92] hover:underline break-all min-w-0"
    >
      {trimmed}
    </a>
  )
}

export interface PublicCalendarEvent {
  id: string
  title: string
  description: string | null
  event_date: string
  end_date: string | null
  location: string | null
  registration_link: string | null
  committee_name: string | null
}

interface Props {
  events: PublicCalendarEvent[]
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatGoogleDate(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

function getEffectiveEndIso(event: PublicCalendarEvent) {
  return (
    event.end_date ||
    new Date(new Date(event.event_date).getTime() + 90 * 60 * 1000).toISOString()
  )
}

function formatTimeRange(event: PublicCalendarEvent) {
  const startStr = new Date(event.event_date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  if (!event.end_date) return startStr
  const endStr = new Date(event.end_date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  return `${startStr} – ${endStr}`
}

function getGoogleCalendarUrl(event: PublicCalendarEvent) {
  const start = formatGoogleDate(event.event_date)
  const end = formatGoogleDate(getEffectiveEndIso(event))
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description || '',
    location: event.location || '',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

function downloadSingleIcs(event: PublicCalendarEvent) {
  const start = formatGoogleDate(event.event_date)
  const end = formatGoogleDate(getEffectiveEndIso(event))
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NCNW Manhattan Section//Events Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@manhattanncnw.org`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${event.title}`,
    event.location ? `LOCATION:${renderClickableLocation(event.location)}` : '',
    event.description ? `DESCRIPTION:${event.description.replace(/\r?\n/g, '\\n')}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

function toDateKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function PublicCalendarClient({ events }: Props) {
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month')
  const [timeFilter, setTimeFilter] = useState<'upcoming' | 'past'>('upcoming')

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const upcoming: PublicCalendarEvent[] = []
    const past: PublicCalendarEvent[] = []
    for (const ev of events) {
      if (new Date(ev.event_date) >= today) {
        upcoming.push(ev)
      } else {
        past.push(ev)
      }
    }
    return { upcomingEvents: upcoming, pastEvents: past }
  }, [events])

  const filteredListEvents = timeFilter === 'upcoming' ? upcomingEvents : pastEvents
  const [currentMonth, setCurrentMonth] = useState(() => {
    const firstEvent = events[0]
    if (firstEvent) {
      const d = new Date(firstEvent.event_date)
      return new Date(d.getFullYear(), d.getMonth(), 1)
    }
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedEvent, setSelectedEvent] = useState<PublicCalendarEvent | null>(null)

  const eventsByDay = useMemo(() => {
    const map = new Map<string, PublicCalendarEvent[]>()
    for (const ev of events) {
      const key = toDateKey(new Date(ev.event_date))
      const existing = map.get(key) ?? []
      existing.push(ev)
      map.set(key, existing)
    }
    return map
  }, [events])

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDayOfMonth = new Date(year, month, 1)
    const startOffset = firstDayOfMonth.getDay()
    const startDate = new Date(year, month, 1 - startOffset)
    const days: Date[] = []
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate)
      d.setDate(startDate.getDate() + i)
      days.push(d)
    }
    return days
  }, [currentMonth])

  const todayKey = toDateKey(new Date())

  if (events.length === 0) {
    return (
      <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-12 text-center space-y-3">
        <h2 className="text-2xl font-bold text-[#3C0258]">New Events Coming Soon</h2>
        <p className="text-sm text-[#555555] max-w-md mx-auto">
          Our committees are planning upcoming meetings, workshops, and community service
          events. Check back soon or sign in to the Member Portal for updates.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-sm border border-gray-300 overflow-hidden bg-white">
          <button
            type="button"
            onClick={() => setViewMode('month')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              viewMode === 'month'
                ? 'bg-[#3C0258] text-white'
                : 'text-[#333333] hover:bg-gray-50'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Month
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#3C0258] text-white'
                : 'text-[#333333] hover:bg-gray-50'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            List ({events.length})
          </button>
        </div>

        <a
          href="/api/calendar/feed"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F9F7FC] border border-[#642D92]/30 hover:bg-[#DEBFFF]/40 text-[#3C0258] text-xs font-semibold rounded-sm transition"
        >
          <Download className="w-3.5 h-3.5" />
          Download All (.ics)
        </a>
      </div>

      {viewMode === 'month' && (
        <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 bg-[#F9F7FC]">
            <h2 className="text-lg sm:text-xl font-bold text-[#3C0258]">
              {currentMonth.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const now = new Date()
                  setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1))
                }}
                className="px-3 py-1.5 text-xs font-semibold border border-gray-300 bg-white hover:bg-gray-50 text-[#333333] rounded-sm cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() - 1,
                      1
                    )
                  )
                }
                className="p-1.5 border border-gray-300 bg-white hover:bg-gray-50 rounded-sm cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() + 1,
                      1
                    )
                  )
                }
                className="p-1.5 border border-gray-300 bg-white hover:bg-gray-50 rounded-sm cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#555555]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-gray-200">
            {calendarDays.map((day) => {
              const key = toDateKey(day)
              const isCurrentMonth = day.getMonth() === currentMonth.getMonth()
              const isToday = key === todayKey
              const dayEvents = eventsByDay.get(key) ?? []

              return (
                <div
                  key={key}
                  className={`min-h-[92px] sm:min-h-[112px] p-1.5 sm:p-2 ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-semibold w-6 h-6 inline-flex items-center justify-center rounded-full ${
                        isToday
                          ? 'bg-[#3C0258] text-white'
                          : isCurrentMonth
                            ? 'text-[#18191A]'
                            : 'text-gray-400'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="w-full text-left text-[11px] font-semibold px-1.5 py-1 rounded-sm truncate bg-[#DDB6EF] text-[#3C0258] hover:bg-[#cfa0e6] transition cursor-pointer"
                        title={ev.title}
                      >
                        {new Date(ev.event_date).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}{' '}
                        {ev.title}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {viewMode === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListEvents.map((event) => {
            const dateObj = new Date(event.event_date)
            const formattedDate = dateObj.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })

            return (
              <article
                key={event.id}
                className="bg-white border border-gray-200 rounded-sm p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                    {event.committee_name || 'Section-Wide'}
                  </span>
                  <h3 className="text-lg font-bold text-[#18191A]">{event.title}</h3>
                  <p className="text-sm font-medium text-[#3C0258] flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 shrink-0" />
                    {formattedDate} &middot; {formatTimeRange(event)}
                  </p>
                  {event.location && (
                    <p className="text-sm text-[#555555] flex items-start gap-2">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#642D92]" />
                      <span className="break-words">{renderClickableLocation(event.location)}</span>
                    </p>
                  )}
                  {event.description && (
                    <p className="text-sm text-[#555555] leading-relaxed">
                      {event.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100 flex gap-2">
                  <a
                    href={getGoogleCalendarUrl(event)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Google Cal
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadSingleIcs(event)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    .ics
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white rounded-sm max-w-lg w-full p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                  {selectedEvent.committee_name || 'Section-Wide'}
                </span>
                <h3 className="text-xl font-bold text-[#18191A]">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-[#333333]">
              <p className="flex items-center gap-2 font-medium text-[#3C0258]">
                <CalendarIcon className="w-4 h-4 shrink-0" />
                {new Date(selectedEvent.event_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                &middot; {formatTimeRange(selectedEvent)}
              </p>
              {selectedEvent.location && (
                <p className="flex items-start gap-2 text-[#555555]">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#642D92]" />
                  <span>{/^https?:\/\//i.test(selectedEvent.location.trim()) ? (
                    <a
                      href={selectedEvent.location.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#290049] underline break-all hover:opacity-80"
                    >
                      {renderClickableLocation(selectedEvent.location)}
                    </a>
                  ) : (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedEvent.location.trim())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#290049] underline hover:opacity-80"
                    >
                      {renderClickableLocation(selectedEvent.location)}
                    </a>
                  )}</span>
                </p>
              )}
              {selectedEvent.description && (
                <p className="text-[#555555] leading-relaxed pt-1">
                  {selectedEvent.description}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200 flex gap-2">
              <a
                href={getGoogleCalendarUrl(selectedEvent)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-xs font-semibold rounded-sm transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Add to Google Calendar
              </a>
              <button
                type="button"
                onClick={() => downloadSingleIcs(selectedEvent)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download .ics
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
