import { createClient } from '@/lib/supabase/server'
export const instant = false
import Link from 'next/link'
import { PROGRAMS } from '@/lib/committees'

export default async function ProgramsPage() {
  const supabase = await createClient()
  const { data: mediaRows } = await supabase
    .from('program_media')
    .select('program_slug, slot, photo_url')
    .eq('slot', 'cover')
  const coverMap: Record<string, string> = {}
  for (const row of mediaRows ?? []) {
    if (row.photo_url) coverMap[row.program_slug] = row.photo_url
  }
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      {/* 1. Charcoal Header Banner */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Programs
            </h1>
            <p className="text-lg text-[#B9B9B9]">
              Select any program below to view photos, details, and upcoming events.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Balanced 2x2 Program Grid */}
      <section className="bg-[#BF97F0] border-y border-[#3C0258]/15 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {PROGRAMS.map((program) => (
              <Link
                key={program.slug}
                href={`/programs/${program.slug}`}
                className="flex flex-col bg-white border border-transparent hover:border-[#3C0258] rounded-sm overflow-hidden transition group"
              >
                {/* Photo Placeholder */}
                <div className="h-52 w-full bg-[#F9F7FC] border-b border-gray-100 flex items-center justify-center overflow-hidden">
                  {coverMap[program.slug] ? (
                    <img
                      src={coverMap[program.slug]}
                      alt={program.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#642D92]/60">
                      Photo Coming Soon
                    </span>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-7 flex flex-col flex-1 justify-between space-y-5">
                  <div className="space-y-2.5">
                    <h2 className="text-2xl font-bold text-[#18191A] group-hover:text-[#3C0258] transition">
                      {program.name}
                    </h2>
                    <p className="text-base text-[#555555] leading-relaxed">
                      {program.summary}
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-[#3C0258] group-hover:underline">
                    View Photos &amp; Events &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Public Events Callout */}
      <section className="mt-auto bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">Want to attend an event?</h2>
            <p className="text-[#DEBFFF] text-base">
              Check the event calendar!
            </p>
          </div>
          <Link
            href="/events"
            className="shrink-0 px-7 py-3.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
          >
            View Events Calendar
          </Link>
        </div>
      </section>
    </main>
  )
}
