'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Calendar as CalendarIcon,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'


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

export interface CalendarEvent {
  id: string
  title: string
  description: string | null
  event_date: string
  end_date: string | null
  location: string | null
  committee_name: string | null
  visibility: string
  status: string | null
  created_by: string | null
  rsvp_count: number
  user_rsvped: boolean
}

interface Props {
  initialEvents: CalendarEvent[]
  userId: string
  userRole: 'super_admin' | 'admin' | 'chair' | 'member'
  userCommittee: string | null
}

type RecurrenceType =
  | 'none'
  | 'weekly'
  | 'biweekly'
  | 'monthly_date'
  | 'monthly_nth_weekday'
  | 'yearly'

const COMMITTEE_OPTIONS = [
  'National Event',
  'State Coalition',
  'Executive Committee',
  'Audit',
  'Bylaws',
  'Community Service',
  'Good Health WINS',
  'International Affairs',
  'Resource Development',
  'Social Justice',
  'Website and Social Media',
  'YACA',
]

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getNthWeekdayLabel(dateStr: string) {
  if (!dateStr) return 'Every month on this weekday'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return 'Every month on this weekday'
  const nth = Math.floor((d.getDate() - 1) / 7) + 1
  const suffix =
    nth === 1 ? '1st' : nth === 2 ? '2nd' : nth === 3 ? '3rd' : `${nth}th`
  return `Every month on the ${suffix} ${WEEKDAYS[d.getDay()]}`
}

function generateOccurrences(
  startDateStr: string,
  endDateStr: string,
  recurrence: RecurrenceType,
  count: number
): { start: Date; end: Date | null }[] {
  const baseStart = new Date(startDateStr)
  const baseEnd = endDateStr ? new Date(endDateStr) : null
  const durationMs =
    baseEnd && !Number.isNaN(baseEnd.getTime())
      ? baseEnd.getTime() - baseStart.getTime()
      : null

  if (recurrence === 'none' || count <= 1) {
    return [{ start: baseStart, end: baseEnd }]
  }

  const dates: { start: Date; end: Date | null }[] = []
  const targetWeekday = baseStart.getDay()
  const targetNth = Math.floor((baseStart.getDate() - 1) / 7) + 1

  for (let i = 0; i < count; i++) {
    const nextStart = new Date(baseStart.getTime())
    if (recurrence === 'weekly') {
      nextStart.setDate(baseStart.getDate() + i * 7)
    } else if (recurrence === 'biweekly') {
      nextStart.setDate(baseStart.getDate() + i * 14)
    } else if (recurrence === 'monthly_date') {
      nextStart.setMonth(baseStart.getMonth() + i)
    } else if (recurrence === 'monthly_nth_weekday') {
      nextStart.setDate(1)
      nextStart.setMonth(baseStart.getMonth() + i)
      const diff = (targetWeekday - nextStart.getDay() + 7) % 7
      nextStart.setDate(1 + diff + (targetNth - 1) * 7)
      nextStart.setHours(
        baseStart.getHours(),
        baseStart.getMinutes(),
        baseStart.getSeconds(),
        0
      )
    } else if (recurrence === 'yearly') {
      nextStart.setFullYear(baseStart.getFullYear() + i)
    }

    const nextEnd =
      durationMs !== null ? new Date(nextStart.getTime() + durationMs) : null
    dates.push({ start: nextStart, end: nextEnd })
  }

  return dates
}

function formatGoogleDate(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

function getEffectiveEndIso(event: CalendarEvent) {
  return (
    event.end_date ||
    new Date(new Date(event.event_date).getTime() + 90 * 60 * 1000).toISOString()
  )
}

function formatTimeRange(event: CalendarEvent) {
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

function toLocalDateTimeInput(iso: string | null) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day}T${hh}:${mm}`
}

function getGoogleCalendarUrl(event: CalendarEvent) {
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

function downloadSingleIcs(event: CalendarEvent) {
  const start = formatGoogleDate(event.event_date)
  const end = formatGoogleDate(getEffectiveEndIso(event))
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NCNW Manhattan Section//Member Calendar//EN',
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

export default function MemberCalendarClient({
  initialEvents,
  userId,
  userRole,
  userCommittee,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [viewMode, setViewMode] = useState<'month' | 'list' | 'my_rsvps'>('month')
  const [listFilter, setListFilter] = useState<'upcoming' | 'past'>('upcoming')
  const [expandedDescriptions, setExpandedDescriptions] = useState<Record<string, boolean>>({})

  const now = new Date()
  const upcomingEvents = events
    .filter((ev) => new Date(ev.end_date || ev.event_date) >= now)
    .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())
  const pastEvents = events
    .filter((ev) => new Date(ev.end_date || ev.event_date) < now)
    .sort((a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime())
  const myUpcomingRsvpCount = upcomingEvents.filter((ev) => ev.user_rsvped).length
  const baseListEvents = listFilter === 'upcoming' ? upcomingEvents : pastEvents
  const displayedListEvents =
    viewMode === 'my_rsvps'
      ? baseListEvents.filter((ev) => ev.user_rsvped)
      : baseListEvents
  const [currentMonth, setCurrentMonth] = useState(() => {
    const firstEvent = initialEvents[0]
    if (firstEvent) {
      const d = new Date(firstEvent.event_date)
      return new Date(d.getFullYear(), d.getMonth(), 1)
    }
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const canAddEvents =
    userRole === 'super_admin' || userRole === 'admin' || userRole === 'chair'
  const isAdmin = userRole === 'super_admin' || userRole === 'admin'

  const [title, setTitle] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [committeeName, setCommitteeName] = useState<string>(
    userRole === 'chair' ? userCommittee || '' : ''
  )
  const [visibility, setVisibility] = useState<'members_only' | 'public'>('members_only')
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none')
  const [occurrences, setOccurrences] = useState<number>(6)

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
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

  function resetForm() {
    setEditingEventId(null)
    setTitle('')
    setEventDate('')
    setEndDate('')
    setLocation('')
    setDescription('')
    setCommitteeName(userRole === 'chair' ? userCommittee || '' : '')
    setVisibility('members_only')
    setRecurrence('none')
    setOccurrences(6)
  }

  function openCreateForDay(day: Date) {
    if (!canAddEvents) return
    resetForm()
    const y = day.getFullYear()
    const m = String(day.getMonth() + 1).padStart(2, '0')
    const d = String(day.getDate()).padStart(2, '0')
    setEventDate(`${y}-${m}-${d}T10:30`)
    setEndDate(`${y}-${m}-${d}T12:00`)
    setShowForm(true)
  }

  function openEditForm(event: CalendarEvent) {
    setEditingEventId(event.id)
    setTitle(event.title)
    setEventDate(toLocalDateTimeInput(event.event_date))
    setEndDate(toLocalDateTimeInput(event.end_date))
    setLocation(event.location || '')
    setDescription(event.description || '')
    setCommitteeName(event.committee_name || '')
    setVisibility(
      event.visibility === 'public' ? 'public' : 'members_only'
    )
    setRecurrence('none')
    setSelectedEvent(null)
    setShowForm(true)
  }

  async function handleSubmitEvent(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const finalCommittee =
      userRole === 'chair'
        ? userCommittee
        : committeeName.trim() === ''
          ? null
          : committeeName.trim()

    if (editingEventId) {
      const { data, error: updateError } = await supabase
        .from('events')
        .update({
          title: title.trim(),
          description: description.trim() || null,
          event_date: new Date(eventDate).toISOString(),
          end_date: endDate ? new Date(endDate).toISOString() : null,
          location: location.trim() || null,
          committee_name: finalCommittee,
          visibility,
        })
        .eq('id', editingEventId)
        .select()
        .single()

      setSubmitting(false)

      if (updateError) {
        setError(updateError.message)
        return
      }

      setEvents((prev) =>
        prev
          .map((item) =>
            item.id === editingEventId
              ? {
                  ...item,
                  title: data.title,
                  description: data.description,
                  event_date: data.event_date,
                  end_date: data.end_date ?? null,
                  location: data.location,
                  committee_name: data.committee_name,
                  visibility: data.visibility,
                }
              : item
          )
          .sort(
            (a, b) =>
              new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
          )
      )

      resetForm()
      setShowForm(false)
      router.refresh()
      return
    }

    const datesToCreate = generateOccurrences(
      eventDate,
      endDate,
      recurrence,
      recurrence === 'none' ? 1 : Math.min(Math.max(occurrences, 1), 24)
    )

    const rowsToInsert = datesToCreate.map((d) => ({
      title: title.trim(),
      description: description.trim() || null,
      event_date: d.start.toISOString(),
      end_date: d.end ? d.end.toISOString() : null,
      location: location.trim() || null,
      committee_name: finalCommittee,
      visibility,
      status: 'published',
      created_by: userId,
    }))

    const { data, error: insertError } = await supabase
      .from('events')
      .insert(rowsToInsert)
      .select()

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    const newEvents: CalendarEvent[] = (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      event_date: row.event_date,
      end_date: row.end_date ?? null,
      location: row.location,
      committee_name: row.committee_name,
      visibility: row.visibility,
      status: row.status,
      created_by: row.created_by,
      rsvp_count: 0,
      user_rsvped: false,
    }))

    setEvents((prev) =>
      [...prev, ...newEvents].sort(
        (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
      )
    )

    resetForm()
    setShowForm(false)
    router.refresh()
  }

  async function handleToggleRsvp(event: CalendarEvent) {
    setTogglingId(event.id)
    setError(null)

    if (event.user_rsvped) {
      const { error: delError } = await supabase
        .from('event_rsvps')
        .delete()
        .eq('event_id', event.id)
        .eq('user_id', userId)

      if (delError) {
        setError(delError.message)
      } else {
        const updated = {
          ...event,
          user_rsvped: false,
          rsvp_count: Math.max(0, event.rsvp_count - 1),
        }
        setEvents((prev) => prev.map((i) => (i.id === event.id ? updated : i)))
        if (selectedEvent?.id === event.id) setSelectedEvent(updated)
      }
    } else {
      const { error: upsertError } = await supabase.from('event_rsvps').upsert(
        { event_id: event.id, user_id: userId, status: 'going' },
        { onConflict: 'event_id,user_id' }
      )

      if (upsertError) {
        setError(upsertError.message)
      } else {
        const updated = {
          ...event,
          user_rsvped: true,
          rsvp_count: event.rsvp_count + 1,
        }
        setEvents((prev) => prev.map((i) => (i.id === event.id ? updated : i)))
        if (selectedEvent?.id === event.id) setSelectedEvent(updated)
      }
    }

    setTogglingId(null)
  }

  async function handleDeleteEvent(eventId: string) {
    setError(null)
    const { error: delError } = await supabase.from('events').delete().eq('id', eventId)
    if (delError) {
      setError(delError.message)
      return
    }
    setEvents((prev) => prev.filter((item) => item.id !== eventId))
    if (selectedEvent?.id === eventId) setSelectedEvent(null)
  }

  function canManage(event: CalendarEvent) {
    if (isAdmin) return true
    if (
      userRole === 'chair' &&
      userCommittee &&
      event.committee_name?.toLowerCase() === userCommittee.toLowerCase()
    ) {
      return true
    }
    return false
  }

  const todayKey = toDateKey(new Date())

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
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
                (viewMode === 'list' || viewMode === 'my_rsvps')
                  ? 'bg-[#3C0258] text-white'
                  : 'text-[#333333] hover:bg-gray-50'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List ({upcomingEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('my_rsvps')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'my_rsvps'
                  ? 'bg-[#3C0258] text-white'
                  : 'text-[#333333] hover:bg-gray-50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              My RSVPs ({myUpcomingRsvpCount})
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

        {canAddEvents && (
          <button
            type="button"
            onClick={() => {
              if (showForm) {
                resetForm()
                setShowForm(false)
              } else {
                resetForm()
                setShowForm(true)
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-sm font-semibold rounded-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Close Form' : 'Add Meeting / Event'}
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm">
          {error}
        </div>
      )}

      {/* Role-Scoped Add / Edit Meeting Form */}
      {canAddEvents && showForm && (
        <form
          onSubmit={handleSubmitEvent}
          className="bg-[#F9F7FC] border-t-4 border-[#642D92] rounded-sm p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#3C0258]">
              {editingEventId ? 'Edit Meeting or Event' : 'Add a Meeting or Event'}
            </h2>
            <button
              type="button"
              onClick={() => {
                resetForm()
                setShowForm(false)
              }}
              className="text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-sm font-semibold text-[#18191A]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., General Body Meeting"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Start Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                End Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            {!editingEventId && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#18191A]">
                    Repeat
                  </label>
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
                  >
                    <option value="none">Does not repeat</option>
                    <option value="weekly">Every week</option>
                    <option value="biweekly">Every 2 weeks</option>
                    <option value="monthly_date">Every month (same date)</option>
                    <option value="monthly_nth_weekday">
                      {getNthWeekdayLabel(eventDate)}
                    </option>
                    <option value="yearly">Every year</option>
                  </select>
                </div>

                {recurrence !== 'none' && (
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#18191A]">
                      Number of Occurrences (max 24)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={24}
                      value={occurrences}
                      onChange={(e) => setOccurrences(Number(e.target.value) || 2)}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
                    />
                  </div>
                )}
              </>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">Event/Meeting Type</label>
              {userRole === 'chair' ? (
                <input
                  type="text"
                  disabled
                  value={userCommittee || 'Assigned Committee'}
                  className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-300 rounded-sm text-sm text-[#555555]"
                />
              ) : (
                <select
                  value={committeeName}
                  onChange={(e) => setCommitteeName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
                >
                  <option value="">None / Section-Wide (General)</option>
                  {COMMITTEE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as 'members_only' | 'public')
                }
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                <option value="members_only">Members Only (Portal Calendar)</option>
                <option value="public">Public (Also shown on /events)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Location / Zoom Link
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., 108 W 146th St, New York, NY 10039 or Zoom link"
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Description / Agenda
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief meeting details or agenda notes..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm()
                setShowForm(false)
              }}
              className="px-5 py-2.5 border border-gray-300 bg-white hover:bg-gray-50 text-[#333333] text-sm font-semibold rounded-sm transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-[#3C0258] hover:bg-[#642D92] text-white text-sm font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : editingEventId
                  ? 'Save Changes'
                  : recurrence === 'none'
                    ? 'Save to Calendar'
                    : `Save ${occurrences} Occurrences`}
            </button>
          </div>
        </form>
      )}

      {/* MONTH GRID VIEW */}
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
                  onClick={() => openCreateForDay(day)}
                  className={`min-h-[96px] sm:min-h-[118px] p-1.5 sm:p-2 transition ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50/70'
                  } ${canAddEvents ? 'cursor-pointer hover:bg-[#F9F7FC]' : ''}`}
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
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedEvent(ev)
                        }}
                        className={`w-full text-left text-[11px] font-semibold px-1.5 py-1 rounded-sm truncate transition cursor-pointer ${
                          ev.visibility === 'public'
                            ? 'bg-[#DDB6EF] text-[#3C0258] hover:bg-[#cfa0e6]'
                            : 'bg-[#DEBFFF]/70 text-[#3C0258] hover:bg-[#DEBFFF]'
                        }`}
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

      {/* LIST VIEW */}
      {(viewMode === 'list' || viewMode === 'my_rsvps') && (
          <>
          <div className="mb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setListFilter('upcoming')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                listFilter === 'upcoming'
                  ? 'bg-[#290049] text-white border-[#290049]'
                  : 'bg-white text-[#555555] border-gray-300 hover:bg-[#F9F7FC]'
              }`}
            >
              Upcoming ({upcomingEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setListFilter('past')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                listFilter === 'past'
                  ? 'bg-[#290049] text-white border-[#290049]'
                  : 'bg-white text-[#555555] border-gray-300 hover:bg-[#F9F7FC]'
              }`}
            >
              Past ({pastEvents.length})
            </button>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedListEvents.map((event) => {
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                      {event.committee_name || 'Section-Wide'}
                    </span>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm ${
                        event.visibility === 'public'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#DEBFFF]/50 text-[#3C0258]'
                      }`}
                    >
                      {event.visibility === 'public' ? 'Public' : 'Members Only'}
                    </span>
                  </div>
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
                  {event.description && (() => {
                    const isExpanded = !!expandedDescriptions[event.id]
                    const isLong = event.description.length > 140
                    return (
                      <div className="space-y-1">
                        <p
                          className={`text-sm text-[#555555] leading-relaxed ${
                            !isExpanded && isLong ? 'line-clamp-3' : ''
                          }`}
                        >
                          {event.description}
                        </p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedDescriptions((prev) => ({
                                ...prev,
                                [event.id]: !prev[event.id],
                              }))
                            }
                            className="text-xs font-semibold text-[#642D92] hover:underline cursor-pointer"
                          >
                            {isExpanded ? 'Show less' : 'Read more'}
                          </button>
                        )}
                      </div>
                    )
                  })()}
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#555555]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Users className="w-4 h-4 text-[#642D92]" />
                      {event.rsvp_count} going
                    </span>
                    {canManage(event) && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditForm(event)}
                          className="inline-flex items-center gap-1 text-[#642D92] hover:underline font-medium cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(event.id)}
                          className="inline-flex items-center gap-1 text-red-600 hover:underline font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === event.id}
                    onClick={() => handleToggleRsvp(event)}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-sm font-semibold rounded-sm transition cursor-pointer disabled:opacity-60 ${
                      event.user_rsvped
                        ? 'bg-[#3C0258] text-white hover:bg-[#642D92]'
                        : 'bg-[#DEBFFF] text-[#3C0258] hover:bg-[#cfa4fa]'
                    }`}
                  >
                    {event.user_rsvped && <CheckCircle2 className="w-4 h-4" />}
                    {togglingId === event.id
                      ? 'Updating...'
                      : event.user_rsvped
                        ? 'Going (Cancel RSVP)'
                        : 'RSVP — Going'}
                  </button>

                  <div className="flex gap-2">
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
                </div>
              </article>
            )
          })}
        </div>
      </>)}

      {/* EVENT DETAIL MODAL */}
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
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                    {selectedEvent.committee_name || 'Section-Wide'}
                  </span>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm ${
                      selectedEvent.visibility === 'public'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#DEBFFF]/50 text-[#3C0258]'
                    }`}
                  >
                    {selectedEvent.visibility === 'public' ? 'Public' : 'Members Only'}
                  </span>
                </div>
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

            <div className="pt-4 border-t border-gray-200 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#555555]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Users className="w-4 h-4 text-[#642D92]" />
                  {selectedEvent.rsvp_count} going
                </span>
                {canManage(selectedEvent) && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEditForm(selectedEvent)}
                      className="inline-flex items-center gap-1 text-[#642D92] hover:underline font-medium cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit Event
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(selectedEvent.id)}
                      className="inline-flex items-center gap-1 text-red-600 hover:underline font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Event
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={togglingId === selectedEvent.id}
                onClick={() => handleToggleRsvp(selectedEvent)}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-sm transition cursor-pointer disabled:opacity-60 ${
                  selectedEvent.user_rsvped
                    ? 'bg-[#3C0258] text-white hover:bg-[#642D92]'
                    : 'bg-[#DEBFFF] text-[#3C0258] hover:bg-[#cfa4fa]'
                }`}
              >
                {selectedEvent.user_rsvped && <CheckCircle2 className="w-4 h-4" />}
                {togglingId === selectedEvent.id
                  ? 'Updating...'
                  : selectedEvent.user_rsvped
                    ? 'Going (Cancel RSVP)'
                    : 'RSVP — Going'}
              </button>

              <div className="flex gap-2">
                <a
                  href={getGoogleCalendarUrl(selectedEvent)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm"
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
        </div>
      )}
    </div>
  )
}
