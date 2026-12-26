'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type SiteContentRow = {
  key: string
  label: string
  page: string
  content: string
  updated_at: string
}

const DEFAULT_PAGES = ['home', 'about', 'programs', 'events', 'membership']

function toSlugKey(page: string, label: string) {
  const cleanPage = page.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')
  const cleanLabel = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')
  return `${cleanPage}_${cleanLabel}`.replace(/^_+|_+$/g, '')
}

export default function SiteContentEditorClient({
  initialRows,
  userId,
}: {
  initialRows: SiteContentRow[]
  userId: string
}) {
  const supabase = createClient()
  const [rows, setRows] = useState<SiteContentRow[]>(initialRows)
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {}
    for (const r of initialRows) map[r.key] = r.content
    return map
  })
  const [savingKey, setSavingKey] = useState<string | null>(null)
  const [deletingKey, setDeletingKey] = useState<string | null>(null)
  const [status, setStatus] = useState<Record<string, string>>({})

  // New block form state
  const [newPage, setNewPage] = useState('home')
  const [customPage, setCustomPage] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [newKey, setNewKey] = useState('')
  const [newContent, setNewContent] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [addSuccess, setAddSuccess] = useState<string | null>(null)

  const pages = Array.from(
    new Set([...DEFAULT_PAGES, ...rows.map((r) => r.page)])
  )

  async function handleAddBlock(e: React.FormEvent) {
    e.preventDefault()
    setAddError(null)
    setAddSuccess(null)

    const targetPage = (newPage === '__custom__' ? customPage : newPage)
      .trim()
      .toLowerCase()
    if (!targetPage) {
      setAddError('Please select or enter a page name.')
      return
    }
    if (!newLabel.trim()) {
      setAddError('Please enter a label for this content block.')
      return
    }

    const finalKey = (newKey.trim() || toSlugKey(targetPage, newLabel)).replace(
      /[^a-z0-9_]/gi,
      '_'
    )
    if (!finalKey) {
      setAddError('Please provide a valid key.')
      return
    }

    setAdding(true)
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from('site_content')
      .insert({
        key: finalKey,
        label: newLabel.trim(),
        page: targetPage,
        content: newContent,
        updated_at: now,
        updated_by: userId,
      })
      .select('key, label, page, content, updated_at')
      .single()

    if (error) {
      setAddError(error.message)
    } else if (data) {
      setRows((prev) => [...prev, data])
      setDrafts((prev) => ({ ...prev, [data.key]: data.content }))
      setNewLabel('')
      setNewKey('')
      setNewContent('')
      setAddSuccess(`Added "${data.label}" (${data.key}) to ${data.page} page.`)
    }
    setAdding(false)
  }

  async function handleSave(row: SiteContentRow) {
    setSavingKey(row.key)
    setStatus((prev) => ({ ...prev, [row.key]: '' }))

    const nextContent = drafts[row.key] ?? ''
    const updatedAt = new Date().toISOString()

    const { error } = await supabase
      .from('site_content')
      .update({
        content: nextContent,
        updated_at: updatedAt,
        updated_by: userId,
      })
      .eq('key', row.key)

    if (error) {
      setStatus((prev) => ({ ...prev, [row.key]: `Error: ${error.message}` }))
    } else {
      setRows((prev) =>
        prev.map((r) =>
          r.key === row.key
            ? { ...r, content: nextContent, updated_at: updatedAt }
            : r
        )
      )
      setStatus((prev) => ({ ...prev, [row.key]: 'Saved live!' }))
    }
    setSavingKey(null)
  }

  async function handleDelete(row: SiteContentRow) {
    if (!confirm(`Delete "${row.label}" (${row.key})?`)) return
    setDeletingKey(row.key)
    setStatus((prev) => ({ ...prev, [row.key]: '' }))

    const { error } = await supabase
      .from('site_content')
      .delete()
      .eq('key', row.key)

    if (error) {
      setStatus((prev) => ({ ...prev, [row.key]: `Error: ${error.message}` }))
    } else {
      setRows((prev) => prev.filter((r) => r.key !== row.key))
    }
    setDeletingKey(null)
  }

  return (
    <div className="space-y-8">
      {/* Add New Content Block Card */}
      <section className="bg-white border border-[#290049]/20 rounded-md p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#290049] mb-1">
          + Add Content Block to Any Page
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          Create a new editable block for any public page. Save updates instantly to Supabase.
        </p>

        <form onSubmit={handleAddBlock} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Page
              </label>
              <select
                value={newPage}
                onChange={(e) => setNewPage(e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
              >
                {DEFAULT_PAGES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)} Page
                  </option>
                ))}
                <option value="__custom__">Other / Custom Page...</option>
              </select>
            </div>

            {newPage === '__custom__' && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Custom Page Slug
                </label>
                <input
                  type="text"
                  placeholder="e.g. contact"
                  value={customPage}
                  onChange={(e) => setCustomPage(e.target.value)}
                  className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Label
              </label>
              <input
                type="text"
                placeholder="e.g. Spring Gala Banner"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Key (optional, auto-generated)
              </label>
              <input
                type="text"
                placeholder={toSlugKey(newPage === '__custom__' ? customPage : newPage, newLabel || 'section_name')}
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Content
            </label>
            <textarea
              rows={3}
              placeholder="Write the text or message to display on the page..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full rounded-sm border border-gray-300 p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
            />
          </div>

          {addError && (
            <p className="text-xs font-medium text-red-600">{addError}</p>
          )}
          {addSuccess && (
            <p className="text-xs font-medium text-green-700">{addSuccess}</p>
          )}

          <button
            type="submit"
            disabled={adding}
            className="px-4 py-2 text-xs font-semibold rounded-sm bg-[#290049] text-white hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {adding ? 'Adding...' : '+ Add & Save Block'}
          </button>
        </form>
      </section>

      {/* Existing Content Blocks Grouped by Page */}
      {pages.map((pageName) => {
        const pageRows = rows.filter((r) => r.page === pageName)
        if (pageRows.length === 0) return null

        return (
          <section
            key={pageName}
            className="bg-white border border-gray-200 rounded-md p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-[#290049] uppercase tracking-wide mb-4">
              {pageName} Page ({pageRows.length})
            </h2>
            <div className="space-y-6">
              {pageRows.map((row) => {
                const isDirty = (drafts[row.key] ?? '') !== row.content
                return (
                  <div
                    key={row.key}
                    className="space-y-2 border-t border-gray-100 pt-4 first:border-t-0 first:pt-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={row.key}
                        className="text-sm font-semibold text-gray-900"
                      >
                        {row.label}
                      </label>
                      <span className="text-xs text-gray-400 font-mono">
                        {row.key}
                      </span>
                    </div>
                    <textarea
                      id={row.key}
                      rows={4}
                      value={drafts[row.key] ?? ''}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [row.key]: e.target.value,
                        }))
                      }
                      className="w-full rounded-sm border border-gray-300 p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSave(row)}
                          disabled={savingKey === row.key || !isDirty}
                          className="px-4 py-1.5 text-xs font-semibold rounded-sm bg-[#290049] text-white hover:opacity-90 disabled:opacity-40 transition-opacity"
                        >
                          {savingKey === row.key ? 'Saving...' : 'Save Changes'}
                        </button>
                        {status[row.key] && (
                          <span
                            className={`text-xs font-medium ${
                              status[row.key].startsWith('Error:')
                                ? 'text-red-600'
                                : 'text-green-700'
                            }`}
                          >
                            {status[row.key]}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        disabled={deletingKey === row.key}
                        className="text-xs font-medium text-red-600 hover:underline disabled:opacity-40"
                      >
                        {deletingKey === row.key ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
