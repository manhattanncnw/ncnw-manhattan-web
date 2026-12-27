import { createClient } from '@/lib/supabase/server'
import { getSiteContentMap } from '@/lib/site-content'
import Link from 'next/link'

export const instant = false

const executiveCommitteeSlots = [
  'President',
  '1st Vice President',
  '2nd Vice President',
  'Recording Secretary',
  'Corresponding Secretary',
  'Treasurer',
]

export default async function AboutPage({
  searchParams,
}: {
  searchParams?: Promise<{ preview?: string }>
}) {
  const sp = searchParams ? await searchParams : {}
  const siteContent = await getSiteContentMap({ preview: sp?.preview === '1' })
  const supabase = await createClient()
  const { data: execRows } = await supabase
    .from('executive_committee')
    .select('id, sort_order, role_title, name, bio, photo_url')
    .order('sort_order', { ascending: true })
  const execMembers = execRows && execRows.length > 0
    ? execRows
    : executiveCommitteeSlots.map((role, i) => ({
        id: String(i),
        sort_order: i + 1,
        role_title: role,
        name: 'Name TBD',
        bio: 'Bio coming soon.',
        photo_url: null as string | null,
      }))
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      {/* 1. Charcoal Header Banner */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              About &amp; History
            </h1>
            <p className="text-lg text-[#B9B9B9]">
              NCNW national history, Manhattan Section history, and our Executive Committee.
            </p>
          </div>
        </div>
      </section>

      {/* 2. NCNW National History (Placeholder) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#3C0258]">
              NCNW National History</h2>
          </div>
          {siteContent.about_national_history && (
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
              {siteContent.about_national_history}
            </p>
          )}
          <div className="hidden">
            <span className="self-start sm:self-auto text-xs font-semibold uppercase tracking-wider text-[#642D92]/80 px-3 py-1.5 border border-[#642D92]/25 rounded-sm bg-white">
              Content Coming Soon
            </span>
          </div>
          <p className="text-base text-[#555555]">
            This section is reserved for the history of the National Council of Negro Women, Inc.
          </p>
        </div>
      </section>

      {/* 3. Manhattan Section History (Placeholder on White) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#3C0258]">
              Manhattan Section History</h2>
          </div>
          {siteContent.about_section_history && (
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
              {siteContent.about_section_history}
            </p>
          )}
          <div className="hidden">
            <span className="self-start sm:self-auto text-xs font-semibold uppercase tracking-wider text-[#642D92]/80 px-3 py-1.5 border border-[#642D92]/25 rounded-sm bg-white">
              Content Coming Soon
            </span>
          </div>
          <p className="text-base text-[#555555]">
            This section is reserved for the Manhattan Section&apos;s history and timeline.
          </p>
        </div>
      </section>

      {/* 4. Executive Committee (#BF97F0 background) */}
      <section className="bg-[#BF97F0] border-y border-[#3C0258]/15 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <h2 className="text-3xl font-bold text-[#18191A]">
              Executive Committee
            </h2>
            <Link
              href="/leadership"
              className="text-sm font-semibold text-[#3C0258] hover:underline"
            >
              View Full Executive Board &rarr;</Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {execMembers.slice(0, 6).map((member) => (
              <div
                key={member.id}
                className="border-2 border-dashed border-[#3C0258]/25 bg-white rounded-sm p-6 space-y-3"
              >
                {/* Photo placeholder */}
                <div className="w-16 h-16 rounded-full bg-[#F9F7FC] border border-[#642D92]/20 overflow-hidden shrink-0">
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
                  <p className="text-lg font-bold text-[#18191A]">{member.name}</p>
                  <p className="text-sm text-[#555555]">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Membership Callout */}
      <section className="mt-auto bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">Ready to Get Involved?</h2>
            <p className="text-[#DEBFFF] text-base">
              Join the NCNW Manhattan Section.
            </p>
          </div>
          <Link
            href="/membership"
            className="shrink-0 px-7 py-3.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
          >
            Become a Member
          </Link>
        </div>
      </section>
    </main>
  )
}
