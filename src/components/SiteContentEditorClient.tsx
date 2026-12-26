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
  const [status, setStatus] = useState<Record<string, string>>({})

  const pages = Array.from(new Set(rows.map((r) => r.page)))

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
          r.key === row.key ? { ...r, content: nextContent, updated_at: updatedAt } : r
        )
      )
      setStatus((prev) => ({ ...prev, [row.key]: 'Saved!' }))
    }
    setSavingKey(null)
  }

  return (
    <div className="space-y-8">
      {pages.map((pageName) => (
        <section
          key={pageName}
          className="bg-white border border-gray-200 rounded-md p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-[#290049] uppercase tracking-wide mb-4">
            {pageName} Page
          </h2>
          <div className="space-y-6">
            {rows
              .filter((r) => r.page === pageName)
              .map((row) => {
                const isDirty = (drafts[row.key] ?? '') !== row.content
                return (
                  <div key={row.key} className="space-y-2 border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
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
                        setDrafts((prev) => ({ ...prev, [row.key]: e.target.value }))
                      }
                      className="w-full rounded-sm border border-gray-300 p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
                    />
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
                  </div>
                )
              })}
          </div>
        </section>
      ))}
    </div>
  )
}