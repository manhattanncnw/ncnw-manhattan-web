'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type Announcement = {
  id: string
  title: string
  body: string
  category: string
  is_pinned: boolean
  created_at: string
}

const CATEGORIES = [
  'General',
  'Meeting',
  'Advocacy',
  'Dues',
  'State Coalition',
]

export default function AnnouncementsBoardClient({
  initialAnnouncements,
  canManage,
  userId,
}: {
  initialAnnouncements: Announcement[]
  canManage: boolean
  userId: string
}) {
  const supabase = createClient()
  const [items, setItems] = useState<Announcement[]>(initialAnnouncements)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState('General')
  const [isPinned, setIsPinned] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('All')

  function sortItems(list: Announcement[]) {
    return [...list].sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return
    setSaving(true)
    setError(null)

    const { data, error: err } = await supabase
      .from('announcements')
      .insert({
        title: title.trim(),
        body: body.trim(),
        category,
        is_pinned: isPinned,
        created_by: userId,
      })
      .select('id, title, body, category, is_pinned, created_at')
      .single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    if (data) {
      setItems((prev) => sortItems([data as Announcement, ...prev]))
    }
    setTitle('')
    setBody('')
    setCategory('General')
    setIsPinned(false)
    setSaving(false)
  }

  async function handleTogglePin(item: Announcement) {
    const { error: err } = await supabase
      .from('announcements')
      .update({ is_pinned: !item.is_pinned })
      .eq('id', item.id)

    if (!err) {
      setItems((prev) =>
        sortItems(
          prev.map((a) =>
            a.id === item.id ? { ...a, is_pinned: !item.is_pinned } : a
          )
        )
      )
    }
  }

  async function handleDelete(id: string) {
    const { error: err } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)

    if (!err) {
      setItems((prev) => prev.filter((a) => a.id !== id))
    }
  }

  const visible =
    filter === 'All' ? items : items.filter((a) => a.category === filter)

  return (
    <div className="space-y-8">
      {canManage && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-[#290049]">
            Post an Announcement
          </h2>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-sm">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., January General Body Meeting Reminder"
                className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#642D92]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#642D92]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Message
            </label>
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share details, deadlines, or links for members..."
              className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#642D92]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-gray-300 text-[#642D92] focus:ring-[#642D92]"
              />
              Pin to top of board
            </label>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#290049] text-white text-sm font-semibold rounded-sm hover:bg-[#411564] disabled:opacity-50"
            >
              {saving ? 'Posting...' : 'Post Announcement'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
              filter === cat
                ? 'bg-[#290049] text-white border-[#290049]'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-sm p-10 text-center text-sm text-gray-500">
          No announcements posted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((item) => (
            <article
              key={item.id}
              className={`bg-white border rounded-sm p-5 shadow-sm space-y-2 ${
                item.is_pinned ? 'border-[#642D92]' : 'border-gray-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {item.is_pinned && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#290049] text-white">
                      Pinned
                    </span>
                  )}
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#642D92]/10 text-[#642D92]">
                    {item.category}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#18191A]">
                {item.title}
              </h3>
              <p className="text-sm text-gray-700 whitespace-pre-line">
                {item.body}
              </p>
              {canManage && (
                <div className="flex items-center gap-3 pt-2 border-t border-gray-100 text-xs">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(item)}
                    className="font-semibold text-[#642D92] hover:underline"
                  >
                    {item.is_pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
