'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, CheckCircle2, MapPin, Plus, Trash2, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface CalendarEvent {
  id: string
  title: string
  description: string | null
  event_date: string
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

const COMMITTEE_OPTIONS = [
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

export default function MemberCalendarClient({
  initialEvents,
  userId,
  userRole,
  userCommittee,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const canAddEvents =
    userRole === 'super_admin' || userRole === 'admin' || userRole === 'chair'
  const isAdmin = userRole === 'super_admin' || userRole === 'admin'

  const [title, setTitle] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [committeeName, setCommitteeName] = useState(
    userCommittee || COMMITTEE_OPTIONS[0]
  )
  const [visibility, setVisibility] = useState<'members_only' | 'public'>('members_only')

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const finalCommittee = userRole === 'chair' ? userCommittee : committeeName

    const { data, error: insertError } = await supabase
      .from('events')
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        event_date: new Date(eventDate).toISOString(),
        location: location.trim() || null,
        committee_name: finalCommittee || null,
        visibility,
        status: 'published',
        created_by: userId,
      })
      .select()
      .single()

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    const newEvent: CalendarEvent = {
      id: data.id,
      title: data.title,
      description: data.description,
      event_date: data.event_date,
      location: data.location,
      committee_name: data.committee_name,
      visibility: data.visibility,
      status: data.status,
      created_by: data.created_by,
      rsvp_count: 0,
      user_rsvped: false,
    }

    setEvents((prev) =>
      [...prev, newEvent].sort(
        (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
      )
    )

    setTitle('')
    setEventDate('')
    setLocation('')
    setDescription('')
    setVisibility('members_only')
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
        setEvents((prev) =>
          prev.map((item) =>
            item.id === event.id
              ? {
                  ...item,
                  user_rsvped: false,
                  rsvp_count: Math.max(0, item.rsvp_count - 1),
                }
              : item
          )
        )
      }
    } else {
      const { error: upsertError } = await supabase.from('event_rsvps').upsert(
        {
          event_id: event.id,
          user_id: userId,
          status: 'going',
        },
        { onConflict: 'event_id,user_id' }
      )

      if (upsertError) {
        setError(upsertError.message)
      } else {
        setEvents((prev) =>
          prev.map((item) =>
            item.id === event.id
              ? { ...item, user_rsvped: true, rsvp_count: item.rsvp_count + 1 }
              : item
          )
        )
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
  }

  function canDelete(event: CalendarEvent) {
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

  return (
    <div className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#555555]">
          Showing <span className="font-semibold text-[#18191A]">{events.length}</span>{' '}
          {events.length === 1 ? 'meeting / event' : 'meetings & events'} (including
          members-only committee sessions).
        </p>

        {canAddEvents && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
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

      {/* Role-Scoped Add Meeting / Event Form */}
      {canAddEvents && showForm && (
        <form
          onSubmit={handleCreateEvent}
          className="bg-[#F9F7FC] border-t-4 border-[#642D92] rounded-sm p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-xl font-bold text-[#3C0258]">
            Add a Meeting or Event
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Website Committee Monthly Sync"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Date &amp; Time *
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
                Committee
              </label>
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
              placeholder="e.g., Harlem Community Room or Zoom link"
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
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 border border-gray-300 bg-white hover:bg-gray-50 text-[#333333] text-sm font-semibold rounded-sm transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-[#3C0258] hover:bg-[#642D92] text-white text-sm font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save to Calendar'}
            </button>
          </div>
        </form>
      )}

      {/* Calendar Events List */}
      {events.length === 0 ? (
        <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-12 text-center space-y-2">
          <Calendar className="w-9 h-9 text-[#642D92]/70 mx-auto" />
          <h3 className="text-xl font-bold text-[#3C0258]">No Meetings Scheduled Yet</h3>
          <p className="text-sm text-[#555555] max-w-md mx-auto">
            {canAddEvents
              ? 'Click "Add Meeting / Event" above to schedule your first committee meeting.'
              : 'Committee chairs will post upcoming meetings and events here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const dateObj = new Date(event.event_date)
            const formattedDate = dateObj.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
            const formattedTime = dateObj.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            })

            return (
              <article
                key={event.id}
                className="bg-white border border-gray-200 rounded-sm p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                      {event.committee_name || 'General'}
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
                    <Calendar className="w-4 h-4 shrink-0" />
                    {formattedDate} &middot; {formattedTime}
                  </p>

                  {event.location && (
                    <p className="text-sm text-[#555555] flex items-start gap-2">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#642D92]" />
                      <span className="break-words">{event.location}</span>
                    </p>
                  )}

                  {event.description && (
                    <p className="text-sm text-[#555555] leading-relaxed">
                      {event.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#555555]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Users className="w-4 h-4 text-[#642D92]" />
                      {event.rsvp_count} going
                    </span>

                    {canDelete(event) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(event.id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:underline font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === event.id}
                    onClick={() => handleToggleRsvp(event)}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-sm transition cursor-pointer disabled:opacity-60 ${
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
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
