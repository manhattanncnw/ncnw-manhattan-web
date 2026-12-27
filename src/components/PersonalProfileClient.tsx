'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type ProfileData = {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
  committee_name: string | null
}

function formatRole(role: string | null) {
  if (!role) return 'Member'
  return role
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function PersonalProfileClient({
  initialProfile,
}: {
  initialProfile: ProfileData
}) {
  const supabase = createClient()
  const [fullName, setFullName] = useState(initialProfile.full_name ?? '')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!fullName.trim()) return
    setSaving(true)
    setStatus(null)

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', initialProfile.id)

    if (error) {
      setStatus({ type: 'error', message: error.message })
    } else {
      setStatus({ type: 'success', message: 'Profile updated successfully.' })
    }
    setSaving(false)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-gray-100">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Email
          </p>
          <p className="text-sm font-medium text-[#18191A] mt-0.5 break-all">
            {initialProfile.email || '—'}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Role
          </p>
          <p className="text-sm font-medium text-[#3C0258] mt-0.5">
            {formatRole(initialProfile.role)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Committee
          </p>
          <p className="text-sm font-medium text-[#18191A] mt-0.5">
            {initialProfile.committee_name?.trim() || 'Not assigned yet'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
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
          <p className="text-xs text-gray-500 mt-1">
            This name is shown in the Member Directory and on event RSVPs.
          </p>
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
