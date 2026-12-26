'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  Clock,
  Eye,
  MessageSquareWarning,
  Search,
  Undo2,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface ApprovalItem {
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
  initialItems: ApprovalItem[]
  reviewerName: string
}

const STATUS_BADGES: Record<string, string> = {
  pending_approval: 'bg-amber-100 text-amber-800',
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-slate-100 text-slate-500',
}

const STATUS_LABELS: Record<string, string> = {
  pending_approval: 'Pending Approval',
  draft: 'Draft / Needs Revision',
  published: 'Published',
  archived: 'Archived',
}

export default function ExecutiveApprovalsClient({
  initialItems,
  reviewerName,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [items, setItems] = useState<ApprovalItem[]>(initialItems)
  const [activeTab, setActiveTab] = useState<'pending_approval' | 'draft' | 'published'>('pending_approval')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [revisionOpenId, setRevisionOpenId] = useState<string | null>(null)
  const [revisionNote, setRevisionNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const counts = useMemo(
    () => ({
      pending_approval: items.filter((i) => i.status === 'pending_approval').length,
      draft: items.filter((i) => i.status === 'draft').length,
      published: items.filter((i) => i.status === 'published').length,
    }),
    [items]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (item.status !== activeTab) return false
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !(item.committee_name || '').toLowerCase().includes(q) &&
        !(item.location || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [items, activeTab, search])

  async function logAuditAction(
    action: 'approved' | 'revision_requested' | 'unpublished',
    item: ApprovalItem,
    notes?: string
  ) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    await supabase.from('audit_logs').insert({
      actor_id: user?.id ?? null,
      actor_name: reviewerName,
      action,
      entity_type: 'event',
      entity_id: item.id,
      entity_title: item.title,
      notes: notes?.trim() || null,
    })
  }

  async function handleApprove(item: ApprovalItem) {
    setBusyId(item.id)
    setError(null)
    setSuccess(null)

    const { data, error: upError } = await supabase
      .from('events')
      .update({ status: 'published' })
      .eq('id', item.id)
      .select(
        'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
      )
      .single()

    setBusyId(null)
    if (upError) {
      setError(upError.message)
      return
    }

    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? (data as ApprovalItem) : i))
    )
    await logAuditAction('approved', item)
    setSuccess(`Approved and published "${item.title}".`)
    router.refresh()
  }

  async function handleRequestRevisions(item: ApprovalItem) {
    setBusyId(item.id)
    setError(null)
    setSuccess(null)

    const stamp = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'America/New_York',
    })

    const noteBlock = revisionNote.trim()
      ? `\n\n[Revision Requested by ${reviewerName} — ${stamp}]\n${revisionNote.trim()}`
      : `\n\n[Revision Requested by ${reviewerName} — ${stamp}]`

    const updatedDescription = `${item.description || ''}${noteBlock}`.trim()

    const { data, error: upError } = await supabase
      .from('events')
      .update({
        status: 'draft',
        description: updatedDescription,
      })
      .eq('id', item.id)
      .select(
        'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
      )
      .single()

    setBusyId(null)
    if (upError) {
      setError(upError.message)
      return
    }

    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? (data as ApprovalItem) : i))
    )
    setRevisionOpenId(null)
    setRevisionNote('')
    await logAuditAction('revision_requested', item, revisionNote)
    setSuccess(`Returned "${item.title}" to draft with revision notes.`)
    router.refresh()
  }

  async function handleUnpublish(item: ApprovalItem) {
    setBusyId(item.id)
    setError(null)
    setSuccess(null)

    const { data, error: upError } = await supabase
      .from('events')
      .update({ status: 'pending_approval' })
      .eq('id', item.id)
      .select(
        'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
      )
      .single()

    setBusyId(null)
    if (upError) {
      setError(upError.message)
      return
    }

    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? (data as ApprovalItem) : i))
    )
    await logAuditAction('unpublished', item)
    setSuccess(`Moved "${item.title}" back to Pending Approval.`)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#F9F7FC] border border-amber-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Awaiting Review
          </p>
          <p className="text-2xl font-bold text-amber-900 mt-1">
            {counts.pending_approval}
          </p>
        </div>
        <div className="bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#555555]">
            Drafts / Revisions
          </p>
          <p className="text-2xl font-bold text-[#18191A] mt-1">
            {counts.draft}
          </p>
        </div>
        <div className="bg-[#F9F7FC] border border-emerald-200 rounded-sm p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Published
          </p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">
            {counts.published}
          </p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('pending_approval')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
              activeTab === 'pending_approval'
                ? 'bg-[#3C0258] text-white'
                : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
            }`}
          >
            <Clock className="w-4 h-4" />
            Pending ({counts.pending_approval})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('draft')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
              activeTab === 'draft'
                ? 'bg-[#3C0258] text-white'
                : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
            }`}
          >
            <MessageSquareWarning className="w-4 h-4" />
            Drafts ({counts.draft})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('published')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
              activeTab === 'published'
                ? 'bg-[#3C0258] text-white'
                : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Published ({counts.published})
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or committee..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
          />
        </div>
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

      {/* Queue List */}
      {filtered.length === 0 ? (
        <div className="bg-[#F9F7FC] border-2 border-dashed border-[#642D92]/30 rounded-sm p-10 text-center space-y-1">
          <p className="text-sm font-semibold text-[#3C0258]">
            No items in {STATUS_LABELS[activeTab] || activeTab}
          </p>
          <p className="text-xs text-[#555555]">
            When committees submit drafts for Executive Board review, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-gray-200 border-l-4 border-l-[#3C0258] rounded-sm p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-sm ${
                      STATUS_BADGES[item.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                      item.visibility === 'public'
                        ? 'bg-purple-100 text-[#3C0258]'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.visibility === 'public' ? (
                      <Eye className="w-3 h-3" />
                    ) : (
                      <Users className="w-3 h-3" />
                    )}
                    {item.visibility === 'public' ? 'Public' : 'Members Only'}
                  </span>
                  <span className="text-xs font-semibold text-[#642D92]">
                    {item.committee_name || 'Section-Wide'}
                  </span>
                </div>

                <span className="text-xs text-[#555555]">
                  {new Date(item.event_date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    timeZone: 'America/New_York',
                  })}{' '}
                  &middot;{' '}
                  {new Date(item.event_date).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    timeZone: 'America/New_York',
                  })}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#18191A]">
                  {item.title}
                </h3>
                {item.location && (
                  <p className="text-xs text-[#555555]">
                    <span className="font-semibold text-[#18191A]">Location:</span>{' '}
                    {item.location}
                  </p>
                )}
                {item.registration_link && (
                  <p className="text-xs text-[#555555]">
                    <span className="font-semibold text-[#18191A]">Registration:</span>{' '}
                    <a
                      href={item.registration_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#642D92] hover:underline break-all"
                    >
                      {item.registration_link}
                    </a>
                  </p>
                )}
              </div>

              {item.description && (
                <div className="bg-[#F9F7FC] border border-gray-100 rounded-sm p-3 text-sm text-[#333333] whitespace-pre-wrap">
                  {item.description}
                </div>
              )}

              {/* Actions */}
              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                {item.status !== 'published' && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleApprove(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve &amp; Publish
                  </button>
                )}

                {item.status === 'pending_approval' && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => {
                      setRevisionOpenId(
                        revisionOpenId === item.id ? null : item.id
                      )
                      setRevisionNote('')
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold rounded-sm cursor-pointer"
                  >
                    <MessageSquareWarning className="w-3.5 h-3.5" />
                    Request Revisions
                  </button>
                )}

                {item.status === 'published' && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleUnpublish(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 border border-gray-300 hover:bg-gray-50 text-[#333333] text-xs font-semibold rounded-sm cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Move Back to Pending
                  </button>
                )}
              </div>

              {/* Inline Revision Note Box */}
              {revisionOpenId === item.id && (
                <div className="bg-amber-50 border border-amber-200 rounded-sm p-4 space-y-3">
                  <label className="block text-xs font-semibold text-amber-900">
                    Revision Feedback (appended to item notes &amp; returned to draft)
                  </label>
                  <textarea
                    rows={3}
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    placeholder="e.g., Please confirm exact room number and attach the updated flyer link."
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-sm text-sm focus:outline-none focus:border-amber-600"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRevisionOpenId(null)
                        setRevisionNote('')
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleRequestRevisions(item)}
                      className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                    >
                      Send Back for Revisions
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
