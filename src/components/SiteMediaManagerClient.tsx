'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type ExecMember = {
  id: string
  sort_order: number
  role_title: string
  name: string
  bio: string
  photo_url: string | null
}

export type ProgramMediaRow = {
  id: string
  program_slug: string
  slot: string
  photo_url: string | null
  caption: string
}

export type LibraryFile = {
  name: string
  path: string
  folder: string
  publicUrl: string
}

const PROGRAMS = [
  { slug: 'yaca', label: 'Youth, Young Adult & Collegiate Affairs (YACA)' },
  { slug: 'social-justice', label: 'Social Justice' },
  { slug: 'community-service', label: 'Community Service' },
  { slug: 'good-health-wins', label: 'Good Health WINS' },
  { slug: 'section-highlights', label: 'Leadership Page — Our Section in Action (/leadership)' },
]

const SLOT_LABELS: Record<string, string> = {
  cover: 'Card Cover Photo (/programs)',
  slot_1: 'Photo Slot 1',
  slot_2: 'Photo Slot 2',
  slot_3: 'Photo Slot 3',
}

export default function SiteMediaManagerClient({
  initialExec,
  initialProgramMedia,
  libraryFiles,
  userId,
}: {
  initialExec: ExecMember[]
  initialProgramMedia: ProgramMediaRow[]
  libraryFiles: LibraryFile[]
  userId: string
}) {
  const supabase = createClient()
  const [tab, setTab] = useState<'exec' | 'programs'>('exec')
  const [execRows, setExecRows] = useState<ExecMember[]>(initialExec)
  const [programRows, setProgramRows] =
    useState<ProgramMediaRow[]>(initialProgramMedia)
  const [selectedProgram, setSelectedProgram] = useState('yaca')
  const [savingId, setSavingId] = useState<string | null>(null)
  const [status, setStatus] = useState<Record<string, string>>({})

  // Media Picker Modal state
  const [pickerTarget, setPickerTarget] = useState<{
    type: 'exec' | 'program'
    id: string
  } | null>(null)

  async function uploadToBucket(file: File, folder: string) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${folder}/${Date.now()}-${safeName}`
    const { error } = await supabase.storage
      .from('site-media')
      .upload(path, file, { cacheControl: '3600', upsert: false })
    if (error) throw error
    const {
      data: { publicUrl },
    } = supabase.storage.from('site-media').getPublicUrl(path)
    return publicUrl
  }

  async function handleSaveExec(member: ExecMember) {
    setSavingId(member.id)
    setStatus((p) => ({ ...p, [member.id]: '' }))
    const { error } = await supabase
      .from('executive_committee')
      .update({
        role_title: member.role_title,
        name: member.name,
        bio: member.bio,
        photo_url: member.photo_url,
        updated_at: new Date().toISOString(),
        updated_by: userId,
      })
      .eq('id', member.id)

    setStatus((p) => ({
      ...p,
      [member.id]: error ? `Error: ${error.message}` : 'Saved live!',
    }))
    setSavingId(null)
  }

  async function handleMoveExec(index: number, direction: -1 | 1) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= execRows.length) return

    const a = execRows[index]
    const b = execRows[targetIndex]
    const tempOrder = -Math.abs(a.sort_order) - 1000

    setSavingId(a.id)
    setStatus((p) => ({ ...p, [a.id]: 'Reordering...' }))

    // Swap sort_order safely in case of a UNIQUE constraint on sort_order
    const { error: e1 } = await supabase
      .from('executive_committee')
      .update({ sort_order: tempOrder })
      .eq('id', a.id)

    const { error: e2 } = await supabase
      .from('executive_committee')
      .update({ sort_order: a.sort_order })
      .eq('id', b.id)

    const { error: e3 } = await supabase
      .from('executive_committee')
      .update({ sort_order: b.sort_order })
      .eq('id', a.id)

    const err = e1 || e2 || e3
    if (err) {
      setStatus((p) => ({ ...p, [a.id]: `Error: ${err.message}` }))
      setSavingId(null)
      return
    }

    const updated = [...execRows]
    updated[index] = { ...b, sort_order: a.sort_order }
    updated[targetIndex] = { ...a, sort_order: b.sort_order }
    setExecRows(updated)
    setStatus((p) => ({ ...p, [a.id]: 'Moved!' }))
    setSavingId(null)
  }

  async function handleSaveProgramSlot(row: ProgramMediaRow) {
    setSavingId(row.id)
    setStatus((p) => ({ ...p, [row.id]: '' }))
    const { error } = await supabase
      .from('program_media')
      .update({
        photo_url: row.photo_url,
        caption: row.caption,
        updated_at: new Date().toISOString(),
        updated_by: userId,
      })
      .eq('id', row.id)

    setStatus((p) => ({
      ...p,
      [row.id]: error ? `Error: ${error.message}` : 'Saved live!',
    }))
    setSavingId(null)
  }

  async function handleExecUpload(member: ExecMember, file: File) {
    setSavingId(member.id)
    try {
      const url = await uploadToBucket(file, 'exec')
      const updated = { ...member, photo_url: url }
      setExecRows((prev) =>
        prev.map((m) => (m.id === member.id ? updated : m))
      )
      await handleSaveExec(updated)
    } catch (e: any) {
      setStatus((p) => ({ ...p, [member.id]: `Upload error: ${e.message}` }))
      setSavingId(null)
    }
  }

  async function handleProgramUpload(row: ProgramMediaRow, file: File) {
    setSavingId(row.id)
    try {
      const url = await uploadToBucket(file, `programs/${row.program_slug}`)
      const updated = { ...row, photo_url: url }
      setProgramRows((prev) =>
        prev.map((r) => (r.id === row.id ? updated : r))
      )
      await handleSaveProgramSlot(updated)
    } catch (e: any) {
      setStatus((p) => ({ ...p, [row.id]: `Upload error: ${e.message}` }))
      setSavingId(null)
    }
  }

  async function handlePickFromLibrary(url: string) {
    if (!pickerTarget) return
    if (pickerTarget.type === 'exec') {
      const member = execRows.find((m) => m.id === pickerTarget.id)
      if (member) {
        const updated = { ...member, photo_url: url }
        setExecRows((prev) =>
          prev.map((m) => (m.id === member.id ? updated : m))
        )
        await handleSaveExec(updated)
      }
    } else {
      const row = programRows.find((r) => r.id === pickerTarget.id)
      if (row) {
        const updated = { ...row, photo_url: url }
        setProgramRows((prev) =>
          prev.map((r) => (r.id === row.id ? updated : r))
        )
        await handleSaveProgramSlot(updated)
      }
    }
    setPickerTarget(null)
  }

  const activeProgramSlots = programRows.filter(
    (r) => r.program_slug === selectedProgram
  )

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('exec')}
          className={`px-4 py-2 text-xs font-semibold rounded-sm ${
            tab === 'exec'
              ? 'bg-[#290049] text-white'
              : 'bg-white border border-gray-200 text-gray-700'
          }`}
        >
          Executive Committee ({execRows.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('programs')}
          className={`px-4 py-2 text-xs font-semibold rounded-sm ${
            tab === 'programs'
              ? 'bg-[#290049] text-white'
              : 'bg-white border border-gray-200 text-gray-700'
          }`}
        >
          Program Photos (4 Programs)
        </button>
      </div>

      {/* Executive Committee Tab */}
      {tab === 'exec' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {execRows.map((member, index) => (
            <div
              key={member.id}
              className="bg-white border border-gray-200 rounded-md p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                      No Photo
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="cursor-pointer px-2.5 py-1 text-[11px] font-semibold rounded-sm bg-[#290049] text-white text-center">
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) handleExecUpload(member, f)
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPickerTarget({ type: 'exec', id: member.id })
                    }
                    className="px-2.5 py-1 text-[11px] font-medium rounded-sm border border-[#290049] text-[#290049] hover:bg-[#290049]/5"
                  >
                    From Media Library
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={member.role_title}
                  onChange={(e) =>
                    setExecRows((prev) =>
                      prev.map((m) =>
                        m.id === member.id
                          ? { ...m, role_title: e.target.value }
                          : m
                      )
                    )
                  }
                  placeholder="Role Title"
                  className="w-full rounded-sm border border-gray-300 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#290049]"
                />
                <input
                  type="text"
                  value={member.name}
                  onChange={(e) =>
                    setExecRows((prev) =>
                      prev.map((m) =>
                        m.id === member.id ? { ...m, name: e.target.value } : m
                      )
                    )
                  }
                  placeholder="Officer Name"
                  className="w-full rounded-sm border border-gray-300 px-3 py-1.5 text-sm font-semibold"
                />
                <textarea
                  rows={3}
                  value={member.bio}
                  onChange={(e) =>
                    setExecRows((prev) =>
                      prev.map((m) =>
                        m.id === member.id ? { ...m, bio: e.target.value } : m
                      )
                    )
                  }
                  placeholder="Short bio..."
                  className="w-full rounded-sm border border-gray-300 p-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveExec(index, -1)}
                    disabled={index === 0 || savingId === member.id}
                    title="Move earlier"
                    className="px-2 py-1 text-xs font-semibold rounded-sm border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-30"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveExec(index, 1)}
                    disabled={index === execRows.length - 1 || savingId === member.id}
                    title="Move later"
                    className="px-2 py-1 text-xs font-semibold rounded-sm border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-30"
                  >
                    →
                  </button>
                  <span className="text-[10px] text-gray-400 ml-1">
                    #{index + 1}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveExec(member)}
                  disabled={savingId === member.id}
                  className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-[#290049] text-white disabled:opacity-40"
                >
                  {savingId === member.id ? 'Saving...' : 'Save Officer'}
                </button>
                {status[member.id] && (
                  <span
                    className={`text-xs font-medium ${
                      status[member.id].includes('Error')
                        ? 'text-red-600'
                        : 'text-green-700'
                    }`}
                  >
                    {status[member.id]}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Program Photos Tab */}
      {tab === 'programs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PROGRAMS.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelectedProgram(p.slug)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-sm ${
                  selectedProgram === p.slug
                    ? 'bg-[#642D92] text-white'
                    : 'bg-white border border-gray-200 text-gray-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeProgramSlots.map((row) => (
              <div
                key={row.id}
                className="bg-white border border-gray-200 rounded-md p-4 space-y-3 shadow-sm"
              >
                <p className="text-xs font-bold text-[#290049] uppercase">
                  {SLOT_LABELS[row.slot] || row.slot}
                </p>
                <div className="aspect-video w-full rounded-sm bg-gray-100 border border-dashed border-gray-300 overflow-hidden flex items-center justify-center">
                  {row.photo_url ? (
                    <img
                      src={row.photo_url}
                      alt={row.slot}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">
                      No photo selected
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer px-3 py-1.5 text-xs font-semibold rounded-sm bg-[#290049] text-white">
                    Upload New
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) handleProgramUpload(row, f)
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPickerTarget({ type: 'program', id: row.id })
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-sm border border-[#290049] text-[#290049] hover:bg-[#290049]/5"
                  >
                    Choose from Media Library
                  </button>
                  {row.photo_url && (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = { ...row, photo_url: null }
                        setProgramRows((prev) =>
                          prev.map((r) => (r.id === row.id ? updated : r))
                        )
                        handleSaveProgramSlot(updated)
                      }}
                      className="text-xs text-red-600 hover:underline ml-auto"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {status[row.id] && (
                  <p
                    className={`text-xs font-medium ${
                      status[row.id].includes('Error')
                        ? 'text-red-600'
                        : 'text-green-700'
                    }`}
                  >
                    {status[row.id]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Media Library Picker Modal */}
      {pickerTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md max-w-3xl w-full max-h-[80vh] flex flex-col shadow-xl">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#290049]">
                Choose from Photo &amp; Flyer Uploader
              </h3>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className="text-xs font-medium text-gray-600 hover:text-gray-900"
              >
                Close ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {libraryFiles.length === 0 ? (
                <p className="col-span-full text-xs text-gray-500 text-center py-8">
                  No images found in your Media Library yet. Upload some in
                  /dashboard/media first.
                </p>
              ) : (
                libraryFiles.map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => handlePickFromLibrary(f.publicUrl)}
                    className="group border border-gray-200 rounded-sm overflow-hidden hover:border-[#290049] text-left"
                  >
                    <div className="aspect-square bg-gray-100 overflow-hidden">
                      <img
                        src={f.publicUrl}
                        alt={f.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="p-1.5 text-[10px] text-gray-600 truncate">
                      {f.folder} / {f.name}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
