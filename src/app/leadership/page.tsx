import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function LeadershipPage() {
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('executive_committee')
    .select('id, sort_order, role_title, name, bio, photo_url')
    .order('sort_order', { ascending: true })

  const members = rows ?? []

  const { data: highlightRows } = await supabase
    .from('program_media')
    .select('slot, photo_url')
    .eq('program_slug', 'section-highlights')
  const highlightMap: Record<string, string> = {}
  for (const r of highlightRows ?? []) {
    if (r.photo_url) highlightMap[r.slot] = r.photo_url
  }

  return (
    <div className="min-h-screen bg-[#F9F7FC]">
      {/* Header */}
      <section className="bg-[#18191A] text-white py-14 px-4">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/about"
            className="text-sm font-medium text-[#CBB2E8] hover:underline"
          >
            ← Back to About Us
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mt-3">
            Executive Committee &amp; Leadership
          </h1>
          <p className="text-[#B9B9B9] mt-2 max-w-2xl">
            Meet the officers and committee chairs serving the NCNW Manhattan Section.
          </p>
        </div>
      </section>

      {/* Grid of all Officers & Chairs */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member) => (
            <div
              key={member.id}
              className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm space-y-4"
            >
              <div className="w-20 h-20 rounded-full bg-[#F9F7FC] border border-[#642D92]/20 overflow-hidden shrink-0">
                {member.photo_url ? (
                  <img
                    src={member.photo_url}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                ) : null}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#642D92]">
                  {member.role_title}
                </p>
                <p className="text-lg font-bold text-[#18191A]">
                  {member.name}
                </p>
                <p className="text-sm text-[#555555]">{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section Highlights Gallery */}
      <section className="max-w-7xl mx-auto px-4 pb-16 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#18191A]">
            Our Section in Action
          </h2>
          <p className="text-sm text-[#555555] mt-1">
            Highlights from our meetings, events, and community work.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((slot) => {
            const url = highlightMap[`slot_${slot}`]
            return (
              <div
                key={slot}
                className="h-56 bg-white border-2 border-dashed border-[#642D92]/25 rounded-sm flex items-center justify-center overflow-hidden shadow-sm"
              >
                {url ? (
                  <img
                    src={url}
                    alt={`Section Highlight ${slot}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#642D92]/60">
                    Photo Slot {slot}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
