'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type RsvpEvent = {
  id: string
  title: string
  event_date: string | null
  location: string | null
}

export type RsvpRecord = {
  event_id: string
  user_id: string
  status: 'going' | 'maybe' | 'not_going'
}

export type AttendeeProfile = {
  id: string
  full_name: string | null
  email: string | null
}

export default function EventRsvpsClient({
  events,
  initialRsvps,
  profiles,
  userId,
}: {
  events: RsvpEvent[]
  initialRsvps: RsvpRecord[]
  profiles: AttendeeProfile[]
  userId: string
}) {
  const supabase = createClient()
  const [rsvps, setRsvps] = useState<RsvpRecord[]>(initialRsvps)
  const [busyEventId, setBusyEventId] = useState<string | null>(null)
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming')

  const profileMap = new Map(profiles.map((p) => [p.id, p]))

  const now = new Date()
  now.setHours(0, 0, 0, 0)

  const upcomingEvents = events.filter((ev) => {
    if (!ev.event_date) return true
    return new Date(ev.event_date) >= now
  })

  const pastEvents = events.filter((ev) => {
    if (!ev.event_date) return false
    return new Date(ev.event_date) < now
  })

  const visibleEvents = filter === 'upcoming' ? upcomingEvents : pastEvents

  async function handleRsvp(
    eventId: string,
    status: 'going' | 'maybe' | 'not_going'
  ) {
    setBusyEventId(eventId)
    setError(null)

    const { error: upsertError } = await supabase
      .from('event_rsvps')
      .upsert(
        {
          event_id: eventId,
          user_id: userId,
          status,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'event_id,user_id' }
      )

    if (upsertError) {
      setError(upsertError.message)
    } else {
      setRsvps((prev) => {
        const filtered = prev.filter(
          (r) => !(r.event_id === eventId && r.user_id === userId)
        )
        return [...filtered, { event_id: eventId, user_id: userId, status }]
      })
    }

    setBusyEventId(null)
  }

  function getAttendeeName(id: string) {
    const p = profileMap.get(id)
    if (!p) return 'Member'
    return p.full_name?.trim() || p.email || 'Member'
  }

  return (
    <div className="bg-white border border-gray-200 rounded-md p-6 shadow-sm space-y-4 mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#290049]">
            Local Event RSVPs
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Click Going on any event below, or click an event&apos;s count to see who is attending.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFilter('upcoming')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
              filter === 'upcoming'
                ? 'bg-[#290049] text-white'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Upcoming ({upcomingEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('past')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
              filter === 'past'
                ? 'bg-[#290049] text-white'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Past ({pastEvents.length})
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-sm px-3 py-2">
          {error}
        </p>
      )}

      {visibleEvents.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-sm p-6 text-center text-xs text-gray-500">
          No {filter} events found.
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {visibleEvents.map((ev) => {
            const eventRsvps = rsvps.filter((r) => r.event_id === ev.id)
            const goingList = eventRsvps.filter((r) => r.status === 'going')
            const maybeList = eventRsvps.filter((r) => r.status === 'maybe')
            const notGoingList = eventRsvps.filter((r) => r.status === 'not_going')
            const myStatus = eventRsvps.find((r) => r.user_id === userId)?.status
            const isBusy = busyEventId === ev.id
            const isExpanded = expandedEventId === ev.id

            return (
              <div key={ev.id} className="py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEventId(isExpanded ? null : ev.id)
                      }
                      className="text-left text-sm font-bold text-gray-900 hover:text-[#642D92] hover:underline"
                    >
                      {ev.title}
                    </button>
                    <p className="text-xs text-gray-500">
                      {ev.event_date
                        ? new Date(ev.event_date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Date TBD'}
                      {ev.location ? ` • ${ev.location}` : ''}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedEventId(isExpanded ? null : ev.id)
                        }
                        className="text-[11px] font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full hover:bg-green-100"
                      >
                        {goingList.length} Going
                      </button>
                      {maybeList.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEventId(isExpanded ? null : ev.id)
                          }
                          className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full hover:bg-amber-100"
                        >
                          {maybeList.length} Maybe
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedEventId(isExpanded ? null : ev.id)
                        }
                        className="text-[11px] font-semibold text-[#642D92] hover:underline ml-1"
                      >
                        {isExpanded ? 'Hide Attendees ▲' : 'View Attendees ▼'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRsvp(ev.id, 'going')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors disabled:opacity-50 ${
                        myStatus === 'going'
                          ? 'bg-[#290049] text-white'
                          : 'border border-[#290049] text-[#290049] hover:bg-[#290049]/5'
                      }`}
                    >
                      {myStatus === 'going' ? '✓ Going' : 'Going'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRsvp(ev.id, 'maybe')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors disabled:opacity-50 ${
                        myStatus === 'maybe'
                          ? 'bg-amber-500 text-white'
                          : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Maybe
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRsvp(ev.id, 'not_going')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors disabled:opacity-50 ${
                        myStatus === 'not_going'
                          ? 'bg-gray-700 text-white'
                          : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      Not Going
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="bg-[#F9F7FC] border border-[#642D92]/15 rounded-sm p-4 space-y-3 text-xs">
                    {goingList.length === 0 &&
                    maybeList.length === 0 &&
                    notGoingList.length === 0 ? (
                      <p className="text-gray-500">No RSVPs yet for this event.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <p className="font-bold text-green-800 uppercase tracking-wider text-[10px] mb-1">
                            Going ({goingList.length})
                          </p>
                          {goingList.length === 0 ? (
                            <p className="text-gray-400">None yet</p>
                          ) : (
                            <ul className="space-y-1">
                              {goingList.map((r) => {
                                const p = profileMap.get(r.user_id)
                                return (
                                  <li key={r.user_id} className="text-gray-800">
                                    <span className="font-medium">
                                      {getAttendeeName(r.user_id)}
                                    </span>
                                    {p?.email && p.full_name?.trim() && (
                                      <span className="block text-[11px] text-gray-500 truncate">
                                        {p.email}
                                      </span>
                                    )}
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </div>

                        <div>
                          <p className="font-bold text-amber-800 uppercase tracking-wider text-[10px] mb-1">
                            Maybe ({maybeList.length})
                          </p>
                          {maybeList.length === 0 ? (
                            <p className="text-gray-400">None</p>
                          ) : (
                            <ul className="space-y-1">
                              {maybeList.map((r) => {
                                const p = profileMap.get(r.user_id)
                                return (
                                  <li key={r.user_id} className="text-gray-800">
                                    <span className="font-medium">
                                      {getAttendeeName(r.user_id)}
                                    </span>
                                    {p?.email && p.full_name?.trim() && (
                                      <span className="block text-[11px] text-gray-500 truncate">
                                        {p.email}
                                      </span>
                                    )}
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </div>

                        <div>
                          <p className="font-bold text-gray-600 uppercase tracking-wider text-[10px] mb-1">
                            Not Going ({notGoingList.length})
                          </p>
                          {notGoingList.length === 0 ? (
                            <p className="text-gray-400">None</p>
                          ) : (
                            <ul className="space-y-1">
                              {notGoingList.map((r) => {
                                const p = profileMap.get(r.user_id)
                                return (
                                  <li key={r.user_id} className="text-gray-700">
                                    {getAttendeeName(r.user_id)}
                                    {p?.email && p.full_name?.trim() && (
                                      <span className="block text-[11px] text-gray-500 truncate">
                                        {p.email}
                                      </span>
                                    )}
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
