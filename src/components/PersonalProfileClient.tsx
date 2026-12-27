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

type CropShape = 'circle' | 'square'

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

  // Cropper state
  const [pendingSrc, setPendingSrc] = useState<string | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [zoom, setZoom] = useState(1)
  const [offsetX, setOffsetX] = useState(0)
  const [offsetY, setOffsetY] = useState(0)
  const [shape, setShape] = useState<CropShape>('circle')

  const [uploading, setUploading] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setStatus(null)

    const reader = new FileReader()
    reader.onload = () => {
      setPendingSrc(reader.result as string)
      setPendingFile(file)
      setZoom(1)
      setOffsetX(0)
      setOffsetY(0)
    }
    reader.readAsDataURL(file)
    // Reset input so re-selecting the same file works
    e.target.value = ''
  }

  function cancelCrop() {
    setPendingSrc(null)
    setPendingFile(null)
    setZoom(1)
    setOffsetX(0)
    setOffsetY(0)
  }

  async function renderCroppedBlob(src: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const size = 400
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Could not initialize canvas'))

        // Center-crop square with zoom and offset
        const baseScale = Math.max(size / img.width, size / img.height)
        const scale = baseScale * zoom
        const drawW = img.width * scale
        const drawH = img.height * scale

        const maxShiftX = Math.max(0, (drawW - size) / 2)
        const maxShiftY = Math.max(0, (drawH - size) / 2)

        const x = (size - drawW) / 2 - (offsetX / 100) * maxShiftX
        const y = (size - drawH) / 2 - (offsetY / 100) * maxShiftY

        ctx.clearRect(0, 0, size, size)
        ctx.drawImage(img, x, y, drawW, drawH)

        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Failed to crop image'))
            resolve(blob)
          },
          'image/webp',
          0.9
        )
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = src
    })
  }

  async function handleConfirmCropAndUpload() {
    if (!pendingSrc || !pendingFile) return
    setUploading(true)
    setStatus(null)

    try {
      const croppedBlob = await renderCroppedBlob(pendingSrc)
      const filePath = `${initialProfile.id}/avatar-${Date.now()}.webp`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, croppedBlob, {
          contentType: 'image/webp',
          upsert: true,
        })

      if (uploadError) throw uploadError

      const { data: publicData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      const newUrl = publicData.publicUrl

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: newUrl })
        .eq('id', initialProfile.id)

      if (updateError) throw updateError

      setAvatarUrl(newUrl)
      cancelCrop()
      setStatus({ type: 'success', message: 'Profile photo updated.' })
    } catch (err: any) {
      setStatus({ type: 'error', message: err?.message ?? 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  async function handleRemovePhoto() {
    if (!avatarUrl) return
    setRemoving(true)
    setStatus(null)

    try {
      // Best-effort delete from storage if it belongs to the avatars bucket
      const marker = '/storage/v1/object/public/avatars/'
      const idx = avatarUrl.indexOf(marker)
      if (idx !== -1) {
        const storagePath = decodeURIComponent(avatarUrl.slice(idx + marker.length))
        await supabase.storage.from('avatars').remove([storagePath])
      }

      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', initialProfile.id)

      if (error) throw error

      setAvatarUrl(null)
      setStatus({ type: 'success', message: 'Profile photo removed.' })
    } catch (err: any) {
      setStatus({ type: 'error', message: err?.message ?? 'Could not remove photo.' })
    } finally {
      setRemoving(false)
    }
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

  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-md'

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

      {/* Photo Upload / Remove */}
      <div className="space-y-4 pb-6 border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-5">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Profile photo"
              className={`w-20 h-20 ${shapeClass} object-cover border border-gray-200`}
            />
          ) : (
            <div
              className={`w-20 h-20 ${shapeClass} bg-[#F9F7FC] border border-[#642D92]/20 flex items-center justify-center text-2xl font-bold text-[#3C0258]`}
            >
              {(fullName || initialProfile.email || 'M').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading || removing}
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-1.5 text-xs font-semibold rounded-sm border border-[#3C0258] text-[#3C0258] hover:bg-[#F9F7FC] disabled:opacity-50"
              >
                {avatarUrl ? 'Change Photo' : 'Upload Photo'}
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  disabled={uploading || removing}
                  onClick={handleRemovePhoto}
                  className="px-4 py-1.5 text-xs font-semibold rounded-sm border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {removing ? 'Removing...' : 'Remove Photo'}
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500">
              JPG, PNG, or WebP. You can shape and crop before uploading.
            </p>
          </div>
        </div>

        {/* Inline Crop & Shape Editor */}
        {pendingSrc && (
          <div className="bg-[#F9F7FC] border border-[#642D92]/20 rounded-sm p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3C0258]">
                Shape &amp; Crop Photo
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShape('circle')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-sm border ${
                    shape === 'circle'
                      ? 'bg-[#290049] text-white border-[#290049]'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  Circle
                </button>
                <button
                  type="button"
                  onClick={() => setShape('square')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-sm border ${
                    shape === 'square'
                      ? 'bg-[#290049] text-white border-[#290049]'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  Square
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div
                className={`relative w-40 h-40 shrink-0 overflow-hidden border-2 border-[#3C0258]/40 bg-white ${shapeClass}`}
              >
                <img
                  src={pendingSrc}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    transform: `translate(${-offsetX * 0.4}%, ${-offsetY * 0.4}%) scale(${zoom})`,
                  }}
                  className="w-full h-full object-cover origin-center select-none pointer-events-none"
                />
              </div>

              <div className="w-full space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1 text-gray-700 font-medium">
                    <span>Zoom</span>
                    <span>{zoom.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-[#290049]"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1 text-gray-700 font-medium">
                    <span>Horizontal Position</span>
                    <span>{offsetX}%</span>
                  </div>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={offsetX}
                    onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
                    className="w-full accent-[#290049]"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1 text-gray-700 font-medium">
                    <span>Vertical Position</span>
                    <span>{offsetY}%</span>
                  </div>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
                    className="w-full accent-[#290049]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleConfirmCropAndUpload}
                    className="px-4 py-1.5 bg-[#290049] text-white font-semibold rounded-sm hover:bg-[#411564] disabled:opacity-50"
                  >
                    {uploading ? 'Uploading...' : 'Crop & Upload'}
                  </button>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={cancelCrop}
                    className="px-4 py-1.5 border border-gray-300 bg-white text-gray-700 font-semibold rounded-sm hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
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
