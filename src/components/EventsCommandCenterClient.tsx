'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Plus,
  Search,
  Trash2,
  Undo2,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface ManagedEvent {
  id: string
  title: string
  description: string | null
  event_date: string
  end_date: string | null
  location: string | null
  registration_link: string | null
  committee_name: string | null
  visibility: string
  status: string
}

interface Props {
  initialEvents: ManagedEvent[]
  userRole: 'super_admin' | 'admin' | 'chair' | 'member'
  userCommittee: string | null
  committees: string[]
}

const STATUS_BADGES: Record<string, string> = {
  published: 'bg-emerald-100 text-emerald-800',
  pending_approval: 'bg-amber-100 text-amber-800',
  draft: 'bg-gray-100 text-gray-700',
  archived: 'bg-slate-100 text-slate-500',
}

const STATUS_LABELS: Record<string, string> = {
  published: 'Published',
  pending_approval: 'Pending Approval',
  draft: 'Draft',
  archived: 'Archived',
}

function addMonthsPreserveWeekday(date: Date, months: number): Date {
  const dayOfWeek = date.getDay()
  const occurrence = Math.ceil(date.getDate() / 7)
  const target = new Date(date.getTime())
  target.setDate(1)
  target.setMonth(target.getMonth() + months)

  let count = 0
  while (target.getMonth() === (date.getMonth() + months) % 12) {
    if (target.getDay() === dayOfWeek) {
      count++
      if (count === occurrence) break
    }
    target.setDate(target.getDate() + 1)
  }
  target.setHours(date.getHours(), date.getMinutes(), 0, 0)
  return target
}

export default function EventsCommandCenterClient({
  initialEvents,
  userRole,
  userCommittee,
  committees,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const isAdmin = userRole === 'super_admin' || userRole === 'admin'

  const [events, setEvents] = useState<ManagedEvent[]>(initialEvents)
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'create'>('all')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  // Filters
  const [search, setSearch] = useState('')
  const [filterCommittee, setFilterCommittee] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [filterVisibility, setFilterVisibility] = useState('ALL')

  // Create / Propose form state
  const [title, setTitle] = useState('')
  const [committeeName, setCommitteeName] = useState(
    isAdmin ? '' : userCommittee || ''
  )
  const [visibility, setVisibility] = useState<'members_only' | 'public'>(
    'members_only'
  )
  const [eventDate, setEventDate] = useState('')
  const [startTime, setStartTime] = useState('19:00')
  const [endTime, setEndTime] = useState('20:30')
  const [location, setLocation] = useState('')
  const [registrationLink, setRegistrationLink] = useState('')
  const [description, setDescription] = useState('')
  const [proposalNotes, setProposalNotes] = useState('')
  const [recurrence, setRecurrence] = useState<
    'none' | 'weekly' | 'biweekly' | 'monthly_date' | 'monthly_weekday'
  >('none')
  const [repeatCount, setRepeatCount] = useState(6)
  const [submitting, setSubmitting] = useState(false)

  const pendingEvents = useMemo(
    () =>
      events.filter(
        (e) => e.status === 'pending_approval' || e.status === 'draft'
      ),
    [events]
  )

  const publishedCount = events.filter((e) => e.status === 'published').length
  const pendingCount = events.filter(
    (e) => e.status === 'pending_approval'
  ).length

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events.filter((ev) => {
      if (filterCommittee !== 'ALL') {
        if (filterCommittee === 'SECTION_WIDE' && ev.committee_name !== null) {
          return false
        }
        if (
          filterCommittee !== 'SECTION_WIDE' &&
          ev.committee_name !== filterCommittee
        ) {
          return false
        }
      }
      if (filterStatus !== 'ALL' && ev.status !== filterStatus) return false
      if (filterVisibility !== 'ALL' && ev.visibility !== filterVisibility) {
        return false
      }
      if (
        q &&
        !ev.title.toLowerCase().includes(q) &&
        !(ev.location || '').toLowerCase().includes(q) &&
        !(ev.committee_name || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [events, search, filterCommittee, filterStatus, filterVisibility])

  function resetForm() {
    setTitle('')
    setCommitteeName(isAdmin ? '' : userCommittee || '')
    setVisibility('members_only')
    setEventDate('')
    setStartTime('19:00')
    setEndTime('20:30')
    setLocation('')
    setRegistrationLink('')
    setDescription('')
    setProposalNotes('')
    setRecurrence('none')
    setRepeatCount(6)
  }

  function handleDuplicate(ev: ManagedEvent) {
    const start = new Date(ev.event_date)
    setTitle(`${ev.title} (Copy)`)
    setCommitteeName(ev.committee_name || '')
    setVisibility(ev.visibility === 'public' ? 'public' : 'members_only')
    setEventDate(start.toISOString().slice(0, 10))
    setStartTime(
      `${String(start.getHours()).padStart(2, '0')}:${String(
        start.getMinutes()
      ).padStart(2, '0')}`
    )
    if (ev.end_date) {
      const end = new Date(ev.end_date)
      setEndTime(
        `${String(end.getHours()).padStart(2, '0')}:${String(
          end.getMinutes()
        ).padStart(2, '0')}`
      )
    }
    setLocation(ev.location || '')
    setRegistrationLink(ev.registration_link || '')
    setDescription(ev.description || '')
    setActiveTab('create')
    setSuccess(null)
    setError(null)
  }

  async function handleCreate(e: React.FormEvent, submitStatus: 'published' | 'pending_approval' | 'draft') {
    e.preventDefault()
    if (!title.trim() || !eventDate) return
    setError(null)
    setSuccess(null)
    setSubmitting(true)

    const baseStart = new Date(`${eventDate}T${startTime || '19:00'}`)
    const baseEnd = endTime
      ? new Date(`${eventDate}T${endTime}`)
      : null
    const durationMs =
      baseEnd && baseEnd.getTime() > baseStart.getTime()
        ? baseEnd.getTime() - baseStart.getTime()
        : 0

    const combinedDescription = [
      description.trim(),
      proposalNotes.trim() ? `\n\n[Proposal Notes]\n${proposalNotes.trim()}` : '',
    ]
      .join('')
      .trim()

    const total = recurrence === 'none' ? 1 : Math.min(Math.max(repeatCount, 1), 24)
    const rows = []

    for (let i = 0; i < total; i++) {
      let occStart = new Date(baseStart.getTime())
      if (i > 0) {
        if (recurrence === 'weekly') {
          occStart.setDate(occStart.getDate() + i * 7)
        } else if (recurrence === 'biweekly') {
          occStart.setDate(occStart.getDate() + i * 14)
        } else if (recurrence === 'monthly_date') {
          occStart.setMonth(occStart.getMonth() + i)
        } else if (recurrence === 'monthly_weekday') {
          occStart = addMonthsPreserveWeekday(baseStart, i)
        }
      }
      const occEnd = durationMs
        ? new Date(occStart.getTime() + durationMs).toISOString()
        : null

      rows.push({
        title: title.trim(),
        event_date: occStart.toISOString(),
        end_date: occEnd,
        location: location.trim() || null,
        registration_link: registrationLink.trim() || null,
        description: combinedDescription || null,
        committee_name: committeeName || null,
        visibility,
        status: submitStatus,
      })
    }

    const { data, error: insertError } = await supabase
      .from('events')
      .insert(rows)
      .select(
        'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
      )

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    const inserted = (data as ManagedEvent[]) ?? []
    setEvents((prev) =>
      [...prev, ...inserted].sort(
        (a, b) =>
          new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
      )
    )
    resetForm()
    setSuccess(
      inserted.length === 1
        ? `Saved "${inserted[0].title}" as ${STATUS_LABELS[submitStatus] || submitStatus}.`
        : `Created ${inserted.length} recurring events as ${STATUS_LABELS[submitStatus] || submitStatus}.`
    )
    setActiveTab(submitStatus === 'pending_approval' ? 'pending' : 'all')
    router.refresh()
  }

  async function handleStatusChange(
    id: string,
    newStatus: 'published' | 'pending_approval' | 'draft' | 'archived'
  ) {
    setBusyId(id)
    setError(null)
    const { data, error: upError } = await supabase
      .from('events')
      .update({ status: newStatus })
      .eq('id', id)
      .select(
        'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
      )
      .single()

    setBusyId(null)
    if (upError) {
      setError(upError.message)
      return
    }
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? (data as ManagedEvent) : ev))
    )
    router.refresh()
  }

  async function handleDelete(id: string) {
    setBusyId(id)
    setError(null)
    const { error: delError } = await supabase
      .from('events')
      .delete()
      .eq('id', id)
    setBusyId(null)
    if (delError) {
      setError(delError.message)
      return
    }
    setEvents((prev) => prev.filter((ev) => ev.id !== id))
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#555555]">
            Total Events
          </p>
          <p className="text-2xl font-bold text-[#18191A] mt-1">
            {events.length}
          </p>
        </div>
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Pending Approval
          </p>
          <p className="text-2xl font-bold text-amber-800 mt-1">
            {pendingCount}
          </p>
        </div>
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Published
          </p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">
            {publishedCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
            activeTab === 'all'
              ? 'bg-[#3C0258] text-white'
              : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          All Events ({events.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
            activeTab === 'pending'
              ? 'bg-[#3C0258] text-white'
              : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Approvals ({pendingEvents.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('create')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
            activeTab === 'create'
              ? 'bg-[#3C0258] text-white'
              : 'bg-[#DEBFFF] text-[#3C0258] hover:bg-[#cfa4fa]'
          }`}
        >
          <Plus className="w-4 h-4" />
          Propose / Create Event
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-sm">
          {success}
        </div>
      )}

      {/* TAB 1: ALL EVENTS */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or venue..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <select
              value={filterCommittee}
              onChange={(e) => setFilterCommittee(e.target.value)}
              className="px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            >
              <option value="ALL">All Committees</option>
              <option value="SECTION_WIDE">Section-Wide (General)</option>
              {committees.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            >
              <option value="ALL">All Statuses</option>
              <option value="published">Published</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={filterVisibility}
              onChange={(e) => setFilterVisibility(e.target.value)}
              className="px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            >
              <option value="ALL">All Visibility</option>
              <option value="public">Public</option>
              <option value="members_only">Members Only</option>
            </select>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="border-2 border-dashed border-gray-200 rounded-sm p-10 text-center text-sm text-[#555555]">
              No events match your current filters.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white border border-gray-200 rounded-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                          STATUS_BADGES[ev.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {STATUS_LABELS[ev.status] || ev.status}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                          ev.visibility === 'public'
                            ? 'bg-purple-100 text-[#3C0258]'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {ev.visibility === 'public' ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <Users className="w-3 h-3" />
                        )}
                        {ev.visibility === 'public' ? 'Public' : 'Members Only'}
                      </span>
                      <span className="text-xs font-medium text-[#642D92]">
                        {ev.committee_name || 'Section-Wide'}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#18191A]">
                      {ev.title}
                    </p>
                    <p className="text-xs text-[#555555]">
                      {new Date(ev.event_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        timeZone: 'America/New_York',
                      })}{' '}
                      &middot;{' '}
                      {new Date(ev.event_date).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        timeZone: 'America/New_York',
                      })}
                      {ev.location ? ` · ${ev.location}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(ev)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Duplicate
                    </button>
                    {isAdmin && ev.status === 'published' && (
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleStatusChange(ev.id, 'draft')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        Unpublish
                      </button>
                    )}
                    {isAdmin && ev.status !== 'published' && (
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleStatusChange(ev.id, 'published')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white rounded-sm cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Publish
                      </button>
                    )}
                    {(isAdmin ||
                      ev.committee_name?.toLowerCase() ===
                        userCommittee?.toLowerCase()) && (
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() => handleDelete(ev.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PENDING APPROVALS */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingEvents.length === 0 ? (
            <div className="bg-[#F9F7FC] border-2 border-dashed border-[#642D92]/30 rounded-sm p-10 text-center space-y-1">
              <p className="text-sm font-semibold text-[#3C0258]">
                No pending event proposals
              </p>
              <p className="text-xs text-[#555555]">
                Event drafts and proposals submitted by chairs will appear here for review.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="bg-white border-l-4 border-amber-400 border border-gray-200 rounded-sm p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm ${
                          STATUS_BADGES[ev.status]
                        }`}
                      >
                        {STATUS_LABELS[ev.status] || ev.status}
                      </span>
                      <span className="text-xs font-semibold text-[#642D92]">
                        {ev.committee_name || 'Section-Wide'}
                      </span>
                    </div>
                    <span className="text-xs text-[#555555]">
                      {new Date(ev.event_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        timeZone: 'America/New_York',
                      })}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#18191A]">
                    {ev.title}
                  </h3>
                  {ev.location && (
                    <p className="text-xs text-[#555555]">{ev.location}</p>
                  )}
                  {ev.description && (
                    <p className="text-sm text-[#555555] whitespace-pre-wrap pt-1">
                      {ev.description}
                    </p>
                  )}

                  <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === ev.id}
                          onClick={() => handleStatusChange(ev.id, 'published')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-sm cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve &amp; Publish
                        </button>
                        {ev.status === 'pending_approval' && (
                          <button
                            type="button"
                            disabled={busyId === ev.id}
                            onClick={() => handleStatusChange(ev.id, 'draft')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-[#333333] text-xs font-semibold rounded-sm cursor-pointer"
                          >
                            <Undo2 className="w-3.5 h-3.5" />
                            Return to Draft
                          </button>
                        )}
                      </>
                    )}
                    {!isAdmin && ev.status === 'draft' && (
                      <button
                        type="button"
                        disabled={busyId === ev.id}
                        onClick={() =>
                          handleStatusChange(ev.id, 'pending_approval')
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold rounded-sm cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Submit for Approval
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROPOSE / CREATE EVENT */}
      {activeTab === 'create' && (
        <form
          onSubmit={(e) =>
            handleCreate(e, isAdmin ? 'published' : 'pending_approval')
          }
          className="bg-[#F9F7FC] border-t-4 border-[#3C0258] rounded-sm p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-[#3C0258]">
            {isAdmin ? 'Create Section Event or Proposal' : 'Propose an Event to Leadership'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Event / Workshop Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Spring Community Health Fair"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Host Committee
              </label>
              <select
                value={committeeName}
                onChange={(e) => setCommitteeName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                <option value="">None / Section-Wide (General)</option>
                {committees.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Date *
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Start Time *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <option value="public">Public (Homepage &amp; /events)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Repeat Schedule
              </label>
              <select
                value={recurrence}
                onChange={(e) =>
                  setRecurrence(e.target.value as typeof recurrence)
                }
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                <option value="none">Does not repeat</option>
                <option value="weekly">Every week</option>
                <option value="biweekly">Every 2 weeks</option>
                <option value="monthly_date">Monthly (same date)</option>
                <option value="monthly_weekday">Monthly (same weekday)</option>
              </select>
            </div>

            {recurrence !== 'none' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#18191A]">
                  Occurrences
                </label>
                <input
                  type="number"
                  min={2}
                  max={24}
                  value={repeatCount}
                  onChange={(e) => setRepeatCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              NYC Venue / Landmark or Zoom Link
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
              Registration / Survey Link (Optional)
            </label>
            <input
              type="url"
              value={registrationLink}
              onChange={(e) => setRegistrationLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Public / Member Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Event summary, agenda, or RSVP notes..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Proposal Notes for President / Executive Board (Optional)
            </label>
            <textarea
              rows={2}
              value={proposalNotes}
              onChange={(e) => setProposalNotes(e.target.value)}
              placeholder="Expected attendance, budget request, co-host committees, or special requests..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={(e) =>
                handleCreate(
                  e as unknown as React.FormEvent,
                  'draft'
                )
              }
              className="px-4 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
            >
              Save as Draft
            </button>
            {!isAdmin && (
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-[#3C0258] hover:bg-[#642D92] text-white text-xs font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Proposal for Approval'}
              </button>
            )}
            {isAdmin && (
              <>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={(e) =>
                    handleCreate(
                      e as unknown as React.FormEvent,
                      'pending_approval'
                    )
                  }
                  className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold rounded-sm cursor-pointer"
                >
                  Save to Pending Queue
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#3C0258] hover:bg-[#642D92] text-white text-xs font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Publishing...' : 'Publish Event'}
                </button>
              </>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
