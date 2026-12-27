'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type MemberResource = {
  id: string
  title: string
  description: string | null
  category: string
  url: string
  created_at: string
}

const CATEGORIES = [
  'Bylaws & Governance',
  'Volunteer Guides',
  'Meeting Recordings',
  'Forms & Templates',
  'General',
]

export default function MemberResourcesClient({
  initialResources,
  canManage,
  userId,
}: {
  initialResources: MemberResource[]
  canManage: boolean
  userId: string
}) {
  const supabase = createClient()
  const [items, setItems] = useState<MemberResource[]>(initialResources)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Volunteer Guides')
  const [url, setUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !url.trim()) return
    setSaving(true)
    setError(null)

    const normalizedUrl =
      url.trim().startsWith('http://') || url.trim().startsWith('https://')
        ? url.trim()
        : `https://${url.trim()}`

    const { data, error: err } = await supabase
      .from('member_resources')
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        category,
        url: normalizedUrl,
        created_by: userId,
      })
      .select('id, title, description, category, url, created_at')
      .single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    if (data) {
      setItems((prev) => [data as MemberResource, ...prev])
    }
    setTitle('')
    setDescription('')
    setCategory('Volunteer Guides')
    setUrl('')
    setSaving(false)
  }

  async function handleDelete(id: string) {
    const { error: err } = await supabase
      .from('member_resources')
      .delete()
      .eq('id', id)

    if (!err) {
      setItems((prev) => prev.filter((r) => r.id !== id))
    }
  }

  const query = search.trim().toLowerCase()
  const visible = items.filter((item) => {
    const matchesCategory = filter === 'All' || item.category === filter
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      (item.description ?? '').toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })

  return (
    <div className="space-y-8">
      {canManage && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-[#290049]">
            Add a Member Resource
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
                placeholder="e.g., 2026 Section Bylaws (Member Copy)"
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
              Resource Link (Google Drive, PDF, YouTube, Zoom recording, Form)
            </label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#642D92]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Short Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief note on what this document, guide, or recording covers..."
              className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#642D92]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#290049] text-white text-sm font-semibold rounded-sm hover:bg-[#411564] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Add Resource'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search resources..."
          className="w-full sm:w-64 border border-gray-300 rounded-sm px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#642D92]"
        />
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-sm p-10 text-center text-sm text-gray-500">
          No resources found yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-gray-200 rounded-sm p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#642D92]/10 text-[#642D92]">
                    {item.category}
                  </span>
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
                {item.description && (
                  <p className="text-sm text-gray-600">{item.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#3C0258] hover:underline"
                >
                  Open Resource ↗
                </a>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
