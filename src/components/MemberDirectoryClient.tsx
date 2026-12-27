'use client'

import { useState, useMemo } from 'react'

export type DirectoryMember = {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
  committee_name: string | null
  avatar_url?: string | null
}

function formatRole(role: string | null) {
  if (!role) return 'Member'
  return role
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function MemberDirectoryClient({
  members,
}: {
  members: DirectoryMember[]
}) {
  const [search, setSearch] = useState('')
  const [committeeFilter, setCommitteeFilter] = useState('All')

  const committees = useMemo(() => {
    const set = new Set<string>()
    for (const m of members) {
      if (m.committee_name?.trim()) set.add(m.committee_name.trim())
    }
    return ['All', ...Array.from(set).sort()]
  }, [members])

  const query = search.trim().toLowerCase()
  const filtered = members.filter((m) => {
    const matchesCommittee =
      committeeFilter === 'All' ||
      (m.committee_name?.trim() ?? '') === committeeFilter
    const matchesSearch =
      !query ||
      (m.full_name ?? '').toLowerCase().includes(query) ||
      (m.email ?? '').toLowerCase().includes(query) ||
      (m.committee_name ?? '').toLowerCase().includes(query) ||
      (m.role ?? '').toLowerCase().includes(query)
    return matchesCommittee && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {committees.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCommitteeFilter(c)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                committeeFilter === c
                  ? 'bg-[#290049] text-white border-[#290049]'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, role..."
          className="w-full sm:w-64 border border-gray-300 rounded-sm px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#642D92]"
        />
      </div>

      <p className="text-xs text-gray-500">
        Showing {filtered.length} of {members.length} members
      </p>

      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-sm p-10 text-center text-sm text-gray-500">
          No members match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => {
            const displayName = m.full_name?.trim() || 'Unnamed Member'
            const initial = (displayName !== 'Unnamed Member' ? displayName : m.email || 'M')
              .charAt(0)
              .toUpperCase()

            return (
              <div
                key={m.id}
                className="bg-white border border-gray-200 rounded-sm p-5 shadow-sm flex items-start gap-3.5"
              >
                {m.avatar_url ? (
                  <img
                    src={m.avatar_url}
                    alt={displayName}
                    className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#F9F7FC] border border-[#642D92]/20 flex items-center justify-center text-base font-bold text-[#3C0258] shrink-0">
                    {initial}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#18191A] leading-snug truncate">
                      {displayName}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#F9F7FC] text-[#642D92] whitespace-nowrap shrink-0">
                      {formatRole(m.role)}
                    </span>
                  </div>

                  {m.committee_name?.trim() && (
                    <p className="text-xs font-medium text-[#3C0258] truncate">
                      {m.committee_name.trim()}
                    </p>
                  )}

                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      className="block text-xs text-gray-600 hover:text-[#642D92] hover:underline truncate"
                    >
                      {m.email}
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
