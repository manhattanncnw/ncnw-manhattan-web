'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface FormLinkItem {
  id: string
  title: string
  url: string
  category: string
  committee_name: string | null
  description: string | null
  visibility: string
  is_active: boolean
  created_at: string
}

interface Props {
  initialLinks: FormLinkItem[]
  userRole: 'super_admin' | 'admin' | 'chair' | 'member'
  userCommittee: string | null
  committees: string[]
}

const CATEGORIES = [
  { value: 'rsvp', label: 'Event RSVP' },
  { value: 'volunteer', label: 'Volunteer Sign-Up' },
  { value: 'feedback', label: 'Feedback / Post-Event' },
  { value: 'survey', label: 'Member Survey' },
  { value: 'other', label: 'Other Form' },
]

const CATEGORY_BADGES: Record<string, string> = {
  rsvp: 'bg-purple-100 text-[#3C0258]',
  volunteer: 'bg-emerald-100 text-emerald-800',
  feedback: 'bg-amber-100 text-amber-800',
  survey: 'bg-blue-100 text-blue-800',
  other: 'bg-gray-100 text-gray-700',
}

export default function FormLinksManagerClient({
  initialLinks,
  userRole,
  userCommittee,
  committees,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const canManage =
    userRole === 'super_admin' ||
    userRole === 'admin' ||
    userRole === 'chair'
  const isAdmin = userRole === 'super_admin' || userRole === 'admin'

  const [links, setLinks] = useState<FormLinkItem[]>(initialLinks)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'ARCHIVED'>('ACTIVE')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // New form state
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState('rsvp')
  const [committeeName, setCommitteeName] = useState(
    isAdmin ? '' : userCommittee || ''
  )
  const [visibility, setVisibility] = useState<'members_only' | 'public'>('public')
  const [description, setDescription] = useState('')

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return links.filter((item) => {
      if (filterStatus === 'ACTIVE' && !item.is_active) return false
      if (filterStatus === 'ARCHIVED' && item.is_active) return false
      if (filterCategory !== 'ALL' && item.category !== filterCategory) return false
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.url.toLowerCase().includes(q) &&
        !(item.committee_name || '').toLowerCase().includes(q) &&
        !(item.description || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [links, search, filterCategory, filterStatus])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !url.trim()) return
    setError(null)
    setSuccess(null)
    setSubmitting(true)

    const { data, error: insertError } = await supabase
      .from('form_links')
      .insert({
        title: title.trim(),
        url: url.trim(),
        category,
        committee_name: committeeName || null,
        visibility,
        description: description.trim() || null,
        is_active: true,
      })
      .select(
        'id, title, url, category, committee_name, description, visibility, is_active, created_at'
      )
      .single()

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    setLinks((prev) => [data as FormLinkItem, ...prev])
    setTitle('')
    setUrl('')
    setCategory('rsvp')
    setCommitteeName(isAdmin ? '' : userCommittee || '')
    setVisibility('public')
    setDescription('')
    setShowForm(false)
    setSuccess('Form link saved.')
    router.refresh()
  }

  async function handleToggleActive(item: FormLinkItem) {
    setError(null)
    const { data, error: upError } = await supabase
      .from('form_links')
      .update({ is_active: !item.is_active, updated_at: new Date().toISOString() })
      .eq('id', item.id)
      .select(
        'id, title, url, category, committee_name, description, visibility, is_active, created_at'
      )
      .single()

    if (upError) {
      setError(upError.message)
      return
    }
    setLinks((prev) =>
      prev.map((l) => (l.id === item.id ? (data as FormLinkItem) : l))
    )
    router.refresh()
  }

  async function handleDelete(item: FormLinkItem) {
    setError(null)
    const { error: delError } = await supabase
      .from('form_links')
      .delete()
      .eq('id', item.id)

    if (delError) {
      setError(delError.message)
      return
    }
    setLinks((prev) => prev.filter((l) => l.id !== item.id))
    router.refresh()
  }

  async function handleCopy(item: FormLinkItem) {
    try {
      await navigator.clipboard.writeText(item.url)
      setCopiedId(item.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setError('Could not copy link to clipboard.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-sm text-[#555555]">
          Central directory of external RSVP, volunteer, feedback, and survey links (Google Forms, Jotform, Eventbrite, etc.).
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-sm font-semibold rounded-sm transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Close Form' : 'Add Form Link'}
          </button>
        )}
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

      {/* Add Form */}
      {canManage && showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-[#F9F7FC] border-t-4 border-[#3C0258] rounded-sm p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#3C0258]">
              Add External Form or Survey Link
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Form Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Volunteer Sign-Up — Harlem Week"
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                External URL *
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/..."
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Committee
              </label>
              <select
                value={committeeName}
                onChange={(e) => setCommitteeName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                <option value="">Section-Wide (General)</option>
                {committees.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#18191A]">
                Audience
              </label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as 'members_only' | 'public')
                }
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                <option value="public">Public Link</option>
                <option value="members_only">Members Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#18191A]">
              Short Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this form for and when does it close?"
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
              {submitting ? 'Saving...' : 'Save Form Link'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F9F7FC] border border-gray-200 rounded-sm p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search form title, committee, or URL..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
        >
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as 'ALL' | 'ACTIVE' | 'ARCHIVED')
          }
          className="px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
        >
          <option value="ACTIVE">Active Links</option>
          <option value="ARCHIVED">Archived Links</option>
          <option value="ALL">All Links</option>
        </select>
      </div>

      {/* Links List */}
      {filteredLinks.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-sm p-10 text-center text-sm text-[#555555] space-y-1">
          <Link2 className="w-6 h-6 text-[#642D92] mx-auto" />
          <p className="font-semibold text-[#18191A]">No form links found</p>
          <p className="text-xs">
            Click &ldquo;Add Form Link&rdquo; above to save an RSVP, volunteer, or survey link.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLinks.map((item) => {
            const catLabel =
              CATEGORIES.find((c) => c.value === item.category)?.label ||
              item.category

            return (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                        CATEGORY_BADGES[item.category] ||
                        'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {catLabel}
                    </span>
                    <span className="text-xs font-medium text-[#642D92]">
                      {item.committee_name || 'Section-Wide'}
                    </span>
                    {!item.is_active && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-gray-200 text-gray-600">
                        Archived
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-[#18191A]">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="text-xs text-[#555555]">
                      {item.description}
                    </p>
                  )}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#642D92] hover:underline truncate max-w-full"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.url}</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F9F7FC] hover:bg-[#DEBFFF] text-[#3C0258] text-xs font-semibold rounded-sm cursor-pointer transition"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy URL
                      </>
                    )}
                  </button>

                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(item)}
                        className="px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#333333] rounded-sm cursor-pointer"
                      >
                        {item.is_active ? 'Archive' : 'Restore'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
