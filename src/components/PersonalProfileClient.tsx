'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export type ProfileData = {
  id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  birthday: string | null
}

export default function PersonalProfileClient({
  initialProfile,
}: {
  initialProfile: ProfileData
}) {
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [fullName, setFullName] = useState(initialProfile.full_name ?? '')
  const [birthday, setBirthday] = useState(initialProfile.birthday ?? '')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialProfile.avatar_url)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setStatus(null)

    const ext = file.name.split('.').pop() || 'jpg'
    const filePath = `${initialProfile.id}/avatar-${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadError) {
      setStatus({ type: 'error', message: uploadError.message })
      setUploading(false)
      return
    }

    const { data: publicData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    const newUrl = publicData.publicUrl

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: newUrl })
      .eq('id', initialProfile.id)

    if (updateError) {
      setStatus({ type: 'error', message: updateError.message })
    } else {
      setAvatarUrl(newUrl)
      setStatus({ type: 'success', message: 'Profile photo updated.' })
    }

    setUploading(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!fullName.trim()) return
    setSaving(true)
    setStatus(null)

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        birthday: birthday || null,
      })
      .eq('id', initialProfile.id)

    if (error) {
      setStatus({ type: 'error', message: error.message })
    } else {
      setStatus({ type: 'success', message: 'Profile saved.' })
    }
    setSaving(false)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm space-y-6">
      {status && (
        <p
          className={`text-sm px-3 py-2 rounded-sm border ${
            status.type === 'success'
              ? 'text-green-700 bg-green-50 border-green-200'
              : 'text-red-600 bg-red-50 border-red-200'
          }`}
        >
          {status.message}
        </p>
      )}

      {/* Photo Upload */}
      <div className="flex items-center gap-5 pb-6 border-b border-gray-100">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Profile photo"
            className="w-20 h-20 rounded-full object-cover border border-gray-200"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-[#F9F7FC] border border-[#642D92]/20 flex items-center justify-center text-2xl font-bold text-[#3C0258]">
            {(fullName || initialProfile.email || 'M').charAt(0).toUpperCase()}
          </div>
        )}

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-1.5 text-xs font-semibold rounded-sm border border-[#3C0258] text-[#3C0258] hover:bg-[#F9F7FC] disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : avatarUrl ? 'Change Photo' : 'Upload Photo'}
          </button>
          <p className="text-xs text-gray-500">JPG, PNG, or WebP.</p>
        </div>
      </div>

      {/* Name & Birthday */}
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full max-w-md border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#642D92]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
            Birthday
          </label>
          <input
            type="date"
            value={birthday}
            onChange={(e) => setBirthday(e.target.value)}
            className="w-full max-w-md border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#642D92]"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-[#290049] text-white text-sm font-semibold rounded-sm hover:bg-[#411564] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
