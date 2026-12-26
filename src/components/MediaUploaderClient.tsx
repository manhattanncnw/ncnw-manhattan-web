'use client'

import { useState, useRef } from 'react'
import {
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  Trash2,
  Upload,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface MediaFile {
  name: string
  path: string
  publicUrl: string
  size: number
  createdAt: string
  mimeType: string
  category: string
}

interface Props {
  initialFiles: MediaFile[]
  userRole: 'super_admin' | 'admin' | 'chair' | 'member'
}

const CATEGORIES = [
  { value: 'flyers', label: 'Event Flyers' },
  { value: 'gallery', label: 'Program Gallery' },
  { value: 'social', label: 'Social Graphics' },
  { value: 'documents', label: 'Documents (PDF)' },
]

function formatBytes(bytes: number) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function MediaUploaderClient({ initialFiles, userRole }: Props) {
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [files, setFiles] = useState<MediaFile[]>(initialFiles)
  const [category, setCategory] = useState('flyers')
  const [filterCategory, setFilterCategory] = useState('all')
  const [uploading, setUploading] = useState(false)
  const [copiedPath, setCopiedPath] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const canManage =
    userRole === 'super_admin' ||
    userRole === 'admin' ||
    userRole === 'chair'

  async function handleFileSelect(selected: FileList | null) {
    if (!selected || selected.length === 0) return
    setError(null)
    setSuccess(null)
    setUploading(true)

    const uploaded: MediaFile[] = []

    for (const file of Array.from(selected)) {
      if (file.size > 10 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 10 MB limit.`)
        continue
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const path = `${category}/${Date.now()}-${safeName}`

      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) {
        setError(uploadError.message)
        continue
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('media').getPublicUrl(path)

      uploaded.push({
        name: safeName,
        path,
        publicUrl,
        size: file.size,
        createdAt: new Date().toISOString(),
        mimeType: file.type,
        category,
      })
    }

    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''

    if (uploaded.length > 0) {
      setFiles((prev) => [...uploaded, ...prev])
      setSuccess(
        `Uploaded ${uploaded.length} file${uploaded.length > 1 ? 's' : ''} to ${category}.`
      )
    }
  }

  async function handleCopyUrl(file: MediaFile) {
    try {
      await navigator.clipboard.writeText(file.publicUrl)
      setCopiedPath(file.path)
      setTimeout(() => setCopiedPath(null), 2000)
    } catch {
      setError('Could not copy URL to clipboard.')
    }
  }

  async function handleDelete(file: MediaFile) {
    setError(null)
    setSuccess(null)

    const { error: delError } = await supabase.storage
      .from('media')
      .remove([file.path])

    if (delError) {
      setError(delError.message)
      return
    }

    setFiles((prev) => prev.filter((f) => f.path !== file.path))
    setSuccess(`Deleted "${file.name}".`)
  }

  const visibleFiles =
    filterCategory === 'all'
      ? files
      : files.filter((f) => f.category === filterCategory)

  return (
    <div className="space-y-8">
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

      {/* Upload Box */}
      {canManage && (
        <div className="bg-[#F9F7FC] border-t-4 border-[#642D92] rounded-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#3C0258]">
                Upload Flyers &amp; Photos
              </h2>
              <p className="text-xs text-[#555555]">
                JPG, PNG, WebP, GIF, or PDF &middot; Max 10 MB per file.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="media-category"
                className="text-xs font-semibold text-[#18191A]"
              >
                Folder:
              </label>
              <select
                id="media-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2 bg-white border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#642D92]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              handleFileSelect(e.dataTransfer.files)
            }}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#642D92]/40 hover:border-[#642D92] bg-white rounded-sm p-10 text-center cursor-pointer transition space-y-2"
          >
            <Upload className="w-8 h-8 text-[#642D92] mx-auto" />
            <p className="text-sm font-semibold text-[#18191A]">
              {uploading
                ? 'Uploading...'
                : 'Click to choose files or drag and drop here'}
            </p>
            <p className="text-xs text-[#555555]">
              Uploading to <span className="font-semibold">{category}</span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer transition ${
              filterCategory === 'all'
                ? 'bg-[#3C0258] text-white'
                : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
            }`}
          >
            All ({files.length})
          </button>
          {CATEGORIES.map((c) => {
            const count = files.filter((f) => f.category === c.value).length
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => setFilterCategory(c.value)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer transition ${
                  filterCategory === c.value
                    ? 'bg-[#3C0258] text-white'
                    : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
                }`}
              >
                {c.label} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Media Grid */}
      {visibleFiles.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-sm p-10 text-center text-sm text-[#555555]">
          No files in this folder yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleFiles.map((file) => {
            const isPdf =
              file.mimeType === 'application/pdf' ||
              file.name.toLowerCase().endsWith('.pdf')

            return (
              <div
                key={file.path}
                className="bg-white border border-gray-200 rounded-sm overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F9F7FC] flex items-center justify-center overflow-hidden border-b border-gray-100">
                  {isPdf ? (
                    <a
                      href={file.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2 text-[#642D92] hover:underline"
                    >
                      <FileText className="w-10 h-10" />
                      <span className="text-xs font-semibold">Open PDF</span>
                    </a>
                  ) : (
                    <a
                      href={file.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-full"
                    >
                      <img
                        src={file.publicUrl}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                        {file.category}
                      </span>
                      <span className="text-[11px] text-[#555555]">
                        {formatBytes(file.size)}
                      </span>
                    </div>
                    <p
                      className="text-xs font-semibold text-[#18191A] truncate"
                      title={file.name}
                    >
                      {file.name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(file)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F9F7FC] hover:bg-[#DEBFFF] text-[#3C0258] text-xs font-semibold rounded-sm cursor-pointer transition"
                    >
                      {copiedPath === file.path ? (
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
                      <button
                        type="button"
                        onClick={() => handleDelete(file)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
