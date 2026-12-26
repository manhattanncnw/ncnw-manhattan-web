'use client'

import { useState, useMemo, useRef } from 'react'
import {
  FileText,
  Lock,
  Upload,
  ExternalLink,
  Trash2,
  ShieldAlert,
  FolderLock,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface VaultFile {
  name: string
  folder: 'bylaws' | 'audit'
  path: string
  size: number | null
  updated_at: string | null
}

interface Props {
  initialFiles: VaultFile[]
  allowedFolders: Array<'bylaws' | 'audit'>
  userRole: string
}

const FOLDER_LABELS: Record<'bylaws' | 'audit', string> = {
  bylaws: 'Bylaws Committee',
  audit: 'Audit Committee',
}

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDisplayName(name: string) {
  return name.replace(/^\d{10,}-/, '').replace(/_/g, ' ')
}

export default function ConfidentialVaultClient({
  initialFiles,
  allowedFolders,
  userRole,
}: Props) {
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [files, setFiles] = useState<VaultFile[]>(initialFiles)
  const [activeFolder, setActiveFolder] = useState<'bylaws' | 'audit'>(
    allowedFolders[0] ?? 'bylaws'
  )
  const [uploading, setUploading] = useState(false)
  const [busyPath, setBusyPath] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const filteredFiles = useMemo(
    () => files.filter((f) => f.folder === activeFolder),
    [files, activeFolder]
  )

  async function refreshFolder(folder: 'bylaws' | 'audit') {
    const { data, error: listError } = await supabase.storage
      .from('confidential-vault')
      .list(folder, {
        limit: 100,
        sortBy: { column: 'updated_at', order: 'desc' },
      })

    if (listError) {
      setError(listError.message)
      return
    }

    const mapped: VaultFile[] = (data ?? [])
      .filter((item) => item.name && item.name !== '.emptyFolderPlaceholder')
      .map((item) => ({
        name: item.name,
        folder,
        path: `${folder}/${item.name}`,
        size: (item.metadata as { size?: number } | null)?.size ?? null,
        updated_at: item.updated_at ?? null,
      }))

    setFiles((prev) => [
      ...prev.filter((f) => f.folder !== folder),
      ...mapped,
    ])
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setSuccess(null)

    if (file.size > 20 * 1024 * 1024) {
      setError('File exceeds the 20 MB limit.')
      return
    }

    setUploading(true)
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${activeFolder}/${Date.now()}-${cleanName}`

    const { error: upError } = await supabase.storage
      .from('confidential-vault')
      .upload(storagePath, file, {
        cacheControl: '0',
        upsert: false,
      })

    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''

    if (upError) {
      setError(upError.message)
      return
    }

    setSuccess(`Uploaded "${formatDisplayName(file.name)}" to the ${FOLDER_LABELS[activeFolder]} vault.`)
    await refreshFolder(activeFolder)
  }

  async function handleOpenSignedUrl(file: VaultFile) {
    setBusyPath(file.path)
    setError(null)
    setSuccess(null)

    const { data, error: signError } = await supabase.storage
      .from('confidential-vault')
      .createSignedUrl(file.path, 300) // valid for 5 minutes

    setBusyPath(null)

    if (signError || !data?.signedUrl) {
      setError(signError?.message || 'Unable to generate secure download link.')
      return
    }

    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  async function handleDelete(file: VaultFile) {
    if (!window.confirm(`Permanently delete "${formatDisplayName(file.name)}" from the confidential vault?`)) {
      return
    }

    setBusyPath(file.path)
    setError(null)
    setSuccess(null)

    const { error: delError } = await supabase.storage
      .from('confidential-vault')
      .remove([file.path])

    setBusyPath(null)

    if (delError) {
      setError(delError.message)
      return
    }

    setFiles((prev) => prev.filter((f) => f.path !== file.path))
    setSuccess(`Deleted "${formatDisplayName(file.name)}".`)
  }

  return (
    <div className="space-y-6">
      {/* Security Notice Banner */}
      <div className="bg-[#18191A] text-white border-l-4 border-[#DEBFFF] rounded-sm p-4 flex items-start gap-3">
        <Lock className="w-5 h-5 text-[#DEBFFF] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-gray-200">
          <p className="font-semibold text-white">
            Restricted Governance Storage (Signed URLs Only)
          </p>
          <p className="mt-0.5">
            Files in this vault are stored in a private bucket and are never publicly accessible. Each download link expires automatically after 5 minutes. Current access level: <span className="font-semibold text-[#DEBFFF] uppercase">{userRole}</span>.
          </p>
        </div>
      </div>

      {/* Folder Tabs & Upload */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {allowedFolders.map((folder) => {
            const count = files.filter((f) => f.folder === folder).length
            return (
              <button
                key={folder}
                type="button"
                onClick={() => setActiveFolder(folder)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-sm transition cursor-pointer ${
                  activeFolder === folder
                    ? 'bg-[#3C0258] text-white'
                    : 'bg-[#F9F7FC] text-[#3C0258] hover:bg-[#DEBFFF]'
                }`}
              >
                <FolderLock className="w-4 h-4" />
                {FOLDER_LABELS[folder]} ({count})
              </button>
            )
          })}
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
            onChange={handleUpload}
            className="hidden"
            id="vault-upload"
          />
          <label
            htmlFor="vault-upload"
            className={`inline-flex items-center gap-2 px-4 py-2 bg-[#642D92] hover:bg-[#3C0258] text-white text-sm font-semibold rounded-sm transition cursor-pointer ${
              uploading ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : `Upload to ${FOLDER_LABELS[activeFolder]}`}
          </label>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-sm">
          {success}
        </div>
      )}

      {/* Document List */}
      {filteredFiles.length === 0 ? (
        <div className="bg-[#F9F7FC] border-2 border-dashed border-[#642D92]/30 rounded-sm p-10 text-center space-y-1">
          <p className="text-sm font-semibold text-[#3C0258]">
            No documents in {FOLDER_LABELS[activeFolder]} yet
          </p>
          <p className="text-xs text-[#555555]">
            Upload PDF amendments, audit reports, or governance records using the button above (max 20 MB).
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFiles.map((file) => (
            <div
              key={file.path}
              className="bg-white border border-gray-200 border-l-4 border-l-[#3C0258] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <FileText className="w-5 h-5 text-[#642D92] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#18191A] truncate">
                    {formatDisplayName(file.name)}
                  </p>
                  <p className="text-xs text-[#555555] mt-0.5">
                    {formatBytes(file.size)}
                    {file.updated_at && (
                      <>
                        {' '}
                        &middot; Updated{' '}
                        {new Date(file.updated_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          timeZone: 'America/New_York',
                        })}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyPath === file.path}
                  onClick={() => handleOpenSignedUrl(file)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F9F7FC] hover:bg-[#DEBFFF] text-[#3C0258] text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open (5m Link)
                </button>
                <button
                  type="button"
                  disabled={busyPath === file.path}
                  onClick={() => handleDelete(file)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-700 text-xs font-semibold rounded-sm cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
