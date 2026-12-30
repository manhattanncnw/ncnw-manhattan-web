'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  Pencil,
  Plus,
  Send,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface ContentItem {
  id: string
  title: string
  body: string
  status: 'draft' | 'pending_approval' | 'published' | 'archived'
  committee_name: string | null
  created_at: string
  published_at: string | null
  audience?: 'all_members' | 'committee_only'
}

export interface CommitteeEventPreview {
  id: string
  title: string
  event_date: string
  location: string | null
  visibility: string
}

interface Props {
  committeeName: string
  committeeDescription: string
  isConfidential: boolean
  initialContent: ContentItem[]
  upcomingEvents: CommitteeEventPreview[]
  userId: string
  userRole: 'super_admin' | 'admin' | 'chair' | 'member'
  userCommittee: string | null
}

const STATUS_STYLES: Record<ContentItem['status'], string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending_approval: 'bg-amber-100 text-amber-800',
  published: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-slate-100 text-slate-500',
}

const STATUS_LABELS: Record<ContentItem['status'], string> = {
  draft: 'Draft',
  pending_approval: 'Pending Approval',
  published: 'Published',
  archived: 'Archived',
}

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) +
    '-' +
    Date.now().toString(36)
  )
}

export default function CommitteeWorkspaceClient({
  committeeName,
  committeeDescription,
  isConfidential,
  initialContent,
  upcomingEvents,
  userId,
  userRole,
  userCommittee,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [items, setItems] = useState<ContentItem[]>(initialContent)
  const [events, setEvents] = useState<CommitteeEventPreview[]>(upcomingEvents)
  const [showEventForm, setShowEventForm] = useState(false)
  const [eventSubmitting, setEventSubmitting] = useState(false)
  const [evTitle, setEvTitle] = useState('')
  const [evDate, setEvDate] = useState('')
  const [evTime, setEvTime] = useState('19:00')
  const [evLocation, setEvLocation] = useState('')
  const [evVisibility, setEvVisibility] = useState<'members_only' | 'public'>('members_only')
  const [evDescription, setEvDescription] = useState('')
  const [evRegLink, setEvRegLink] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState<'all_members' | 'committee_only'>('all_members')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editBody, setEditBody] = useState('')

  const isAdmin = userRole === 'super_admin' || userRole === 'admin'
  const isCommitteeChair =
    userRole === 'chair' &&
    userCommittee?.toLowerCase() === committeeName.toLowerCase()
  const canEdit = isAdmin || isCommitteeChair

  function startEditing(item: ContentItem) {
    setEditingId(item.id)
    setEditTitle(item.title)
    setEditBody(item.body)
    setError(null)
  }

  function cancelEditing() {
    setEditingId(null)
    setEditTitle('')
    setEditBody('')
  }

  async function handleSaveEdit(e: React.FormEvent, itemId: string) {
    e.preventDefault()
    setUpdatingId(itemId)
    setError(null)

    const { data, error: updateError } = await supabase
      .from('content')
      .update({
        title: editTitle.trim(),
        body: editBody.trim(),
      })
      .eq('id', itemId)
      .select('id, title, body, status, committee_name, created_at, published_at, audience')
      .single()

    setUpdatingId(null)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? (data as ContentItem) : item))
    )
    cancelEditing()
    router.refresh()
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault()
    if (!evTitle.trim() || !evDate) return
    setError(null)
    setEventSubmitting(true)

    const eventIso = new Date(`${evDate}T${evTime || '19:00'}`).toISOString()

    const { data, error: evError } = await supabase
      .from('events')
      .insert({
        title: evTitle.trim(),
        event_date: eventIso,
        location: evLocation.trim() || null,
        visibility: evVisibility,
        description: evDescription.trim() || null,
        registration_link: evRegLink.trim() || null,
        committee_name: committeeName,
        status: 'published',
      })
      .select('id, title, event_date, location, visibility')
      .single()

    setEventSubmitting(false)

    if (evError) {
      setError(evError.message)
      return
    }

    setEvents((prev) =>
      [...prev, data as CommitteeEventPreview].sort(
        (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
      )
    )
    setEvTitle('')
    setEvDate('')
    setEvTime('19:00')
    setEvLocation('')
    setEvVisibility('members_only')
    setEvDescription('')
    setEvRegLink('')
    setShowEventForm(false)
    router.refresh()
  }

  async function handleCreateDraft(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const { data, error: insertError } = await supabase
      .from('content')
      .insert({
        title: title.trim(),
        slug: slugify(title.trim()),
        body: body.trim(),
        committee_name: committeeName,
        author_id: userId,
        status: 'draft',
        audience,
      })
      .select('id, title, body, status, committee_name, created_at, published_at, audience')
      .single()

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    setItems((prev) => [data as ContentItem, ...prev])
    setTitle('')
    setBody('')
    setAudience('all_members')
    setShowForm(false)
    router.refresh()
  }

  async function handleStatusChange(
    itemId: string,
    newStatus: 'draft' | 'pending_approval' | 'published'
  ) {
    setUpdatingId(itemId)
    setError(null)

    const payload: Record<string, string | null> = { status: newStatus }
    if (newStatus === 'published') {
      payload.published_at = new Date().toISOString()
      payload.approved_by = userId
    }

    const { data, error: updateError } = await supabase
      .from('content')
      .update(payload)
      .eq('id', itemId)
      .select('id, title, body, status, committee_name, created_at, published_at, audience')
      .single()

    setUpdatingId(null)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? (data as ContentItem) : item))
    )
    if (editingId === itemId) cancelEditing()
    router.refresh()
  }

  async function handleDelete(itemId: string) {
    setError(null)
    const { error: delError } = await supabase.from('content').delete().eq('id', itemId)
    if (delError) {
      setError(delError.message)
      return
    }
    setItems((prev) => prev.filter((item) => item.id !== itemId))
    if (editingId === itemId) cancelEditing()
    router.refresh()
  }

  const draftCount = items.filter((i) => i.status === 'draft').length
  const pendingCount = items.filter((i) => i.status === 'pending_approval').length
  const publishedCount = items.filter((i) => i.status === 'published').length

  return (
    <div className="space-y-8">
      {/* Header Banner Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#F9F7FC] text-[#642D92]">
              {canEdit ? (isAdmin ? 'Admin Access' : 'Chair Access') : 'View Only'}
            </span>
            {isConfidential && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-amber-50 text-amber-800">
                <Lock className="w-3 h-3" />
                Confidential
              </span>
            )}
          </div>
          <p className="text-sm text-[#555555] pt-1">{committeeDescription}</p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowEventForm((prev) => !prev)
                setShowForm(false)
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#642D92] bg-white hover:bg-[#F9F7FC] text-[#3C0258] text-sm font-semibold rounded-sm transition cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              {showEventForm ? 'Close Event Form' : 'New Event / Workshop'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm((prev) => !prev)
                setShowEventForm(false)
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-sm font-semibold rounded-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {showForm ? 'Close Draft Form' : 'New Draft Update'}
            </button>
          </div>
        )}
      </div>

      {/* Status Summary Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#555555]">
            Drafts
          </p>
          <p className="text-2xl font-bold text-[#18191A] mt-1">{draftCount}</p>
        </div>
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Pending Approval
          </p>
          <p className="text-2xl font-bold text-amber-800 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Published
          </p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">{publishedCount}</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm">
          {error}
        </div>
      )}

      {/* New Event / Workshop Builder Form */}
      {canEdit && showEventForm && (
        <form
          onSubmit={handleCreateEvent}
          className="bg-[#F9F7FC] border-t-4 border-[#3C0258] rounded-sm p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#3C0258]">
              Create Event / Workshop ({committeeName})
            </h2>
            <button
              type="button"
              onClick={() => setShowEventForm(false)}
              className="text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Event / Workshop Title *
              </label>
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="e.g., Community Health Workshop"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Visibility (Public vs. Member-Only)
              </label>
              <select
                value={evVisibility}
                onChange={(e) =>
                  setEvVisibility(e.target.value as 'members_only' | 'public')
                }
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                <option value="members_only">Members Only (Portal Calendar)</option>
                <option value="public">Public (Also shown on Homepage & /events)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Date *
              </label>
              <input
                type="date"
                required
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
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
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              NYC Venue / Landmark or Zoom Link
            </label>
            <input
              type="text"
              value={evLocation}
              onChange={(e) => setEvLocation(e.target.value)}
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
              value={evRegLink}
              onChange={(e) => setEvRegLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Description / Agenda
            </label>
            <textarea
              rows={3}
              value={evDescription}
              onChange={(e) => setEvDescription(e.target.value)}
              placeholder="Event details, agenda, or RSVP notes..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowEventForm(false)}
              className="px-4 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={eventSubmitting}
              className="px-5 py-2 bg-[#3C0258] hover:bg-[#642D92] text-white text-xs font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
            >
              {eventSubmitting ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </form>
      )}

      {/* New Draft Form */}
      {canEdit && showForm && (
        <form
          onSubmit={handleCreateDraft}
          className="bg-[#F9F7FC] border-t-4 border-[#642D92] rounded-sm p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#3C0258]">
              Create Committee Draft
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q1 Committee Update & Call for Volunteers"
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Audience
            </label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as 'all_members' | 'committee_only')}
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            >
              <option value="all_members">All Members (Shown on Announcement Board)</option>
              <option value="committee_only">Committee Only (Internal to {committeeName})</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Body / Notes *
            </label>
            <textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your announcement, recap, or action items..."
              className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#3C0258] hover:bg-[#642D92] text-white text-xs font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save as Draft'}
            </button>
          </div>
        </form>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Content / Updates Column */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-[#18191A] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#642D92]" />
            Announcements &amp; Updates
          </h2>

          {items.length === 0 ? (
            <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#3C0258]">
                No committee updates yet
              </p>
              <p className="text-xs text-[#555555]">
                {canEdit
                  ? 'Click "New Draft Update" above to create your first draft.'
                  : 'Published committee updates will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const isEditing = editingId === item.id

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-sm p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm ${STATUS_STYLES[item.status]}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                      <span className="text-xs text-[#555555]">
                        {new Date(item.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleSaveEdit(e, item.id)}
                        className="space-y-3 pt-1"
                      >
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-[#18191A]">
                            Title *
                          </label>
                          <input
                            type="text"
                            required
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-[#18191A]">
                            Body / Notes *
                          </label>
                          <textarea
                            rows={4}
                            required
                            value={editBody}
                            onChange={(e) => setEditBody(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="px-3 py-1.5 border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={updatingId === item.id}
                            className="px-4 py-1.5 bg-[#3C0258] hover:bg-[#642D92] text-white text-xs font-semibold rounded-sm transition cursor-pointer disabled:opacity-60"
                          >
                            {updatingId === item.id ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <h3 className="text-base font-bold text-[#18191A]">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#555555] whitespace-pre-wrap leading-relaxed">
                          {item.body}
                        </p>
                      </>
                    )}

                    {canEdit && !isEditing && (
                      <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.status === 'draft' && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditing(item)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-[#333333] text-xs font-semibold rounded-sm cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={updatingId === item.id}
                                onClick={() =>
                                  handleStatusChange(item.id, 'pending_approval')
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                              >
                                <Send className="w-3.5 h-3.5" />
                                Submit for Approval
                              </button>
                            </>
                          )}

                          {item.status === 'pending_approval' && isAdmin && (
                            <>
                              <button
                                type="button"
                                disabled={updatingId === item.id}
                                onClick={() => handleStatusChange(item.id, 'published')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Approve &amp; Publish
                              </button>
                              <button
                                type="button"
                                disabled={updatingId === item.id}
                                onClick={() => handleStatusChange(item.id, 'draft')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-[#333333] text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                              >
                                <Undo2 className="w-3.5 h-3.5" />
                                Return to Draft
                              </button>
                            </>
                          )}

                          {item.status === 'pending_approval' && !isAdmin && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                              <Clock className="w-3.5 h-3.5" />
                              Awaiting Admin Approval
                            </span>
                          )}

                          {item.status === 'published' && isAdmin && (
                            <button
                              type="button"
                              disabled={updatingId === item.id}
                              onClick={() => handleStatusChange(item.id, 'draft')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-[#333333] text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                            >
                              <Undo2 className="w-3.5 h-3.5" />
                              Unpublish to Draft
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>

        {/* Upcoming Committee Events Sidebar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#18191A] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#642D92]" />
              Committee Events
            </h2>
            <Link
              href="/dashboard/calendar"
              className="text-xs font-semibold text-[#642D92] hover:underline"
            >
              Open Calendar →
            </Link>
          </div>

          {events.length === 0 ? (
            <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-6 text-center space-y-2">
              <p className="text-xs text-[#555555]">
                No upcoming meetings scheduled for {committeeName}.
              </p>
              <Link
                href="/dashboard/calendar"
                className="inline-block text-xs font-semibold text-[#642D92] hover:underline"
              >
                Schedule on Calendar →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((ev) => (
                <Link
                  key={ev.id}
                  href="/dashboard/calendar"
                  className="block bg-white border border-gray-200 hover:border-[#642D92] rounded-sm p-4 space-y-1 transition"
                >
                  <p className="text-sm font-bold text-[#18191A]">{ev.title}</p>
                  <p className="text-xs font-medium text-[#3C0258]">
                    {new Date(ev.event_date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}{' '}
                    &middot;{' '}
                    {new Date(ev.event_date).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                  {ev.location && (
                    <p className="text-xs text-[#555555] truncate">{ev.location}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
