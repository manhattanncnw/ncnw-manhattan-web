'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type SiteContentRow = {
  key: string
  label: string
  page: string
  content: string
  draft_content: string | null
  has_unpublished_draft: boolean
  updated_at: string
}

export type SiteContentRevision = {
  id: string
  content_key: string
  previous_content: string
  new_content: string
  published_at: string
}

const DEFAULT_PAGES = ['home', 'about', 'programs', 'events', 'membership']

function toSlugKey(page: string, label: string) {
  const cleanPage = page.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')
  const cleanLabel = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')
  return `${cleanPage}_${cleanLabel}`.replace(/^_+|_+$/g, '')
}

function getPreviewPath(page: string) {
  return page === 'home' ? '/?preview=1' : `/${page}?preview=1`
}

export default function SiteContentEditorClient({
  initialRows,
  initialRevisions,
  userId,
}: {
  initialRows: SiteContentRow[]
  initialRevisions: SiteContentRevision[]
  userId: string
}) {
  const supabase = createClient()
  const iframeRef = useRef<HTMLIFrameElement | null>(null)

  const [rows, setRows] = useState<SiteContentRow[]>(initialRows)
  const [revisions, setRevisions] =
    useState<SiteContentRevision[]>(initialRevisions)
  const [activePage, setActivePage] = useState<string>('home')
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>(
    'desktop'
  )

  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {}
    for (const r of initialRows) {
      map[r.key] = r.draft_content ?? r.content
    }
    return map
  })

  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [status, setStatus] = useState<Record<string, string>>({})
  const [showAddForm, setShowAddForm] = useState(false)
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null)

  // Add new block state
  const [newLabel, setNewLabel] = useState('')
  const [newKey, setNewKey] = useState('')
  const [newContent, setNewContent] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)

  const pages = Array.from(
    new Set([...DEFAULT_PAGES, ...rows.map((r) => r.page)])
  )
  const pageRows = rows.filter((r) => r.page === activePage)
  const unpublishedCount = rows.filter((r) => r.has_unpublished_draft).length

  
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return
      if (event.data?.type !== 'CMS_PREVIEW_CLICK') return

      const { key, label, text } = event.data as {
        key?: string
        label?: string
        text?: string
      }

      const match =
        rows.find((r) => key && r.key === key) ||
        rows.find(
          (r) =>
            r.page === activePage &&
            label &&
            r.label.toLowerCase().includes(label.toLowerCase().slice(0, 15))
        )

      if (match) {
        setActivePage(match.page)
        setHighlightedKey(match.key)
        setShowAddForm(false)
        setTimeout(() => {
          const el = document.getElementById(`cms-card-${match.key}`)
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          const ta = el?.querySelector('textarea')
          ta?.focus()
        }, 50)
        setTimeout(() => setHighlightedKey(null), 2500)
      } else {
        setShowAddForm(true)
        setNewLabel(label || '')
        setNewKey(key || toSlugKey(activePage, label || 'section'))
        setNewContent(text || '')
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [rows, activePage])

  function reloadPreview() {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.location.reload()
    }
  }

  async function handleSaveDraft(row: SiteContentRow) {
    setBusyKey(row.key)
    setStatus((prev) => ({ ...prev, [row.key]: '' }))

    const nextDraft = drafts[row.key] ?? ''
    const hasDraft = nextDraft !== row.content
    const now = new Date().toISOString()

    const { error } = await supabase
      .from('site_content')
      .update({
        draft_content: nextDraft,
        has_unpublished_draft: hasDraft,
        updated_at: now,
        updated_by: userId,
      })
      .eq('key', row.key)

    if (error) {
      setStatus((prev) => ({ ...prev, [row.key]: `Error: ${error.message}` }))
    } else {
      setRows((prev) =>
        prev.map((r) =>
          r.key === row.key
            ? {
                ...r,
                draft_content: nextDraft,
                has_unpublished_draft: hasDraft,
                updated_at: now,
              }
            : r
        )
      )
      setStatus((prev) => ({ ...prev, [row.key]: 'Draft saved!' }))
      reloadPreview()
    }
    setBusyKey(null)
  }

  async function handlePublish(row: SiteContentRow) {
    setBusyKey(row.key)
    setStatus((prev) => ({ ...prev, [row.key]: '' }))

    const nextContent = drafts[row.key] ?? ''
    const now = new Date().toISOString()

    // 1. Snapshot previous live content for one-click rollback
    const { data: rev } = await supabase
      .from('site_content_revisions')
      .insert({
        content_key: row.key,
        previous_content: row.content,
        new_content: nextContent,
        published_by: userId,
        published_at: now,
      })
      .select('id, content_key, previous_content, new_content, published_at')
      .single()

    // 2. Publish to live column
    const { error } = await supabase
      .from('site_content')
      .update({
        content: nextContent,
        draft_content: nextContent,
        has_unpublished_draft: false,
        updated_at: now,
        updated_by: userId,
      })
      .eq('key', row.key)

    if (error) {
      setStatus((prev) => ({ ...prev, [row.key]: `Error: ${error.message}` }))
    } else {
      if (rev) setRevisions((prev) => [rev, ...prev])
      setRows((prev) =>
        prev.map((r) =>
          r.key === row.key
            ? {
                ...r,
                content: nextContent,
                draft_content: nextContent,
                has_unpublished_draft: false,
                updated_at: now,
              }
            : r
        )
      )
      setStatus((prev) => ({ ...prev, [row.key]: 'Published live!' }))
      reloadPreview()
    }
    setBusyKey(null)
  }

  async function handleRollback(row: SiteContentRow) {
    const latest = revisions.find((r) => r.content_key === row.key)
    if (!latest) return
    if (
      !confirm(
        `Restore previous published version of "${row.label}"?`
      )
    ) {
      return
    }

    setBusyKey(row.key)
    const now = new Date().toISOString()

    const { error } = await supabase
      .from('site_content')
      .update({
        content: latest.previous_content,
        draft_content: latest.previous_content,
        has_unpublished_draft: false,
        updated_at: now,
        updated_by: userId,
      })
      .eq('key', row.key)

    if (error) {
      setStatus((prev) => ({ ...prev, [row.key]: `Error: ${error.message}` }))
    } else {
      setDrafts((prev) => ({ ...prev, [row.key]: latest.previous_content }))
      setRows((prev) =>
        prev.map((r) =>
          r.key === row.key
            ? {
                ...r,
                content: latest.previous_content,
                draft_content: latest.previous_content,
                has_unpublished_draft: false,
                updated_at: now,
              }
            : r
        )
      )
      setRevisions((prev) => prev.filter((r) => r.id !== latest.id))
      setStatus((prev) => ({ ...prev, [row.key]: 'Rolled back!' }))
      reloadPreview()
    }
    setBusyKey(null)
  }

  async function handleAddBlock(e: React.FormEvent) {
    e.preventDefault()
    setAddError(null)
    if (!newLabel.trim()) {
      setAddError('Please enter a label.')
      return
    }

    const finalKey = (newKey.trim() || toSlugKey(activePage, newLabel)).replace(
      /[^a-z0-9_]/gi,
      '_'
    )
    setAdding(true)
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from('site_content')
      .insert({
        key: finalKey,
        label: newLabel.trim(),
        page: activePage,
        content: newContent,
        draft_content: newContent,
        has_unpublished_draft: false,
        updated_at: now,
        updated_by: userId,
      })
      .select(
        'key, label, page, content, draft_content, has_unpublished_draft, updated_at'
      )
      .single()

    if (error) {
      setAddError(error.message)
    } else if (data) {
      setRows((prev) => [...prev, data])
      setDrafts((prev) => ({ ...prev, [data.key]: data.content }))
      setNewLabel('')
      setNewKey('')
      setNewContent('')
      setShowAddForm(false)
      reloadPreview()
    }
    setAdding(false)
  }

  async function handleDelete(row: SiteContentRow) {
    if (!confirm(`Delete "${row.label}" (${row.key})?`)) return
    setBusyKey(row.key)
    const { error } = await supabase
      .from('site_content')
      .delete()
      .eq('key', row.key)

    if (error) {
      setStatus((prev) => ({ ...prev, [row.key]: `Error: ${error.message}` }))
    } else {
      setRows((prev) => prev.filter((r) => r.key !== row.key))
      reloadPreview()
    }
    setBusyKey(null)
  }

  return (
    <div className="space-y-4">
      {/* Top Page Switcher Bar */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {pages.map((p) => {
            const count = rows.filter(
              (r) => r.page === p && r.has_unpublished_draft
            ).length
            return (
              <button
                key={p}
                type="button"
                onClick={() => setActivePage(p)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold capitalize transition-colors ${
                  activePage === p
                    ? 'bg-[#290049] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {p}
                {count > 0 && (
                  <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[10px] rounded-full bg-amber-400 text-gray-900">
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          {unpublishedCount > 0 && (
            <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-sm">
              {unpublishedCount} draft{unpublishedCount === 1 ? '' : 's'} unpublished
            </span>
          )}
          <div className="inline-flex rounded-sm border border-gray-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`px-2.5 py-1 text-xs font-medium ${
                previewDevice === 'desktop'
                  ? 'bg-[#290049] text-white'
                  : 'bg-white text-gray-600'
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`px-2.5 py-1 text-xs font-medium ${
                previewDevice === 'mobile'
                  ? 'bg-[#290049] text-white'
                  : 'bg-white text-gray-600'
              }`}
            >
              Mobile
            </button>
          </div>
          <button
            type="button"
            onClick={reloadPreview}
            className="px-2.5 py-1 text-xs font-medium border border-gray-200 rounded-sm hover:bg-gray-50"
          >
            Refresh Preview
          </button>
        </div>
      </div>

      {/* Split Screen Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Panel: Editor */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#290049] uppercase tracking-wide">
              {activePage} Page Blocks ({pageRows.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-[#290049] text-white hover:opacity-90"
            >
              {showAddForm ? 'Cancel' : '+ Add Block'}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddBlock}
              className="bg-white border border-[#290049]/30 rounded-md p-4 space-y-3 shadow-sm"
            >
              <p className="text-xs font-semibold text-[#290049]">
                New block on {activePage} page
              </p>
              <input
                type="text"
                placeholder="Label (e.g. Hero Subtitle)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                placeholder={`Key (optional: ${toSlugKey(activePage, newLabel || 'block')})`}
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="w-full rounded-sm border border-gray-300 px-3 py-1.5 text-xs font-mono"
              />
              <textarea
                rows={3}
                placeholder="Content..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full rounded-sm border border-gray-300 p-2.5 text-sm"
              />
              {addError && (
                <p className="text-xs text-red-600">{addError}</p>
              )}
              <button
                type="submit"
                disabled={adding}
                className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-[#290049] text-white hover:opacity-90 disabled:opacity-40"
              >
                {adding ? 'Adding...' : 'Create Block'}
              </button>
            </form>
          )}

          {pageRows.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-300 rounded-md p-6 text-center text-xs text-gray-500">
              No editable blocks for the {activePage} page yet. Click{' '}
              <strong>+ Add Block</strong> to create one.
            </div>
          ) : (
            pageRows.map((row) => {
              const currentDraft = drafts[row.key] ?? ''
              const isDirty = currentDraft !== (row.draft_content ?? row.content)
              const hasRev = revisions.some((r) => r.content_key === row.key)
              const isBusy = busyKey === row.key

              return (
                <div
                  key={row.key}
                  id={`cms-card-${row.key}`}
                  className={`bg-white rounded-md p-4 space-y-2.5 shadow-sm transition-all ${
                    highlightedKey === row.key
                      ? 'border-2 border-[#642D92] ring-2 ring-[#642D92]/30'
                      : 'border border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {row.label}
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono">
                        {row.key}
                      </p>
                    </div>
                    {row.has_unpublished_draft && (
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        Draft
                      </span>
                    )}
                  </div>

                  <textarea
                    rows={4}
                    value={currentDraft}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [row.key]: e.target.value,
                      }))
                    }
                    className="w-full rounded-sm border border-gray-300 p-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#290049]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveDraft(row)}
                        disabled={isBusy || !isDirty}
                        className="px-3 py-1.5 text-xs font-semibold rounded-sm border border-[#290049] text-[#290049] hover:bg-[#290049]/5 disabled:opacity-40"
                      >
                        Save Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePublish(row)}
                        disabled={isBusy}
                        className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-[#290049] text-white hover:opacity-90 disabled:opacity-40"
                      >
                        Publish Live
                      </button>
                      {hasRev && (
                        <button
                          type="button"
                          onClick={() => handleRollback(row)}
                          disabled={isBusy}
                          className="px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:underline disabled:opacity-40"
                        >
                          Undo
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(row)}
                      disabled={isBusy}
                      className="text-xs font-medium text-red-600 hover:underline disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </div>

                  {status[row.key] && (
                    <p
                      className={`text-xs font-medium ${
                        status[row.key].startsWith('Error:')
                          ? 'text-red-600'
                          : 'text-green-700'
                      }`}
                    >
                      {status[row.key]}
                    </p>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Right Panel: Live Public Page Preview */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-md p-3 shadow-sm">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-mono text-gray-500">
              Preview: {getPreviewPath(activePage)}
            </span>
            <a
              href={getPreviewPath(activePage)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#290049] hover:underline"
            >
              Open in new tab ↗
            </a>
          </div>
          <div className="flex justify-center bg-gray-100 rounded-sm p-2 overflow-hidden">
            <iframe
              ref={iframeRef}
              key={activePage}
              src={getPreviewPath(activePage)}
              title={`Preview ${activePage}`}
              className={`bg-white border border-gray-200 rounded-sm h-[720px] transition-all ${
                previewDevice === 'mobile' ? 'w-[390px]' : 'w-full'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
