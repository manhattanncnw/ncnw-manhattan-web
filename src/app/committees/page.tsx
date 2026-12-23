import Link from 'next/link'
import { COMMITTEES } from '@/lib/committees'

export default function CommitteesPage() {
  return (
    <main className="bg-white text-[#333333]">
      {/* 1. Charcoal Header Banner */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Committees &amp; Subcommittees
            </h1>
            <p className="text-lg text-[#B9B9B9]">
              Select any committee below to view photos, details, and upcoming events.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Clickable Committee Flexbox Grid */}
      <section className="bg-[#BF97F0] border-y border-[#3C0258]/15 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-6">
            {COMMITTEES.map((committee) => (
              <Link
                key={committee.slug}
                href={`/committees/${committee.slug}`}
                className="flex flex-col justify-between w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-white border border-transparent hover:border-[#3C0258] rounded-sm overflow-hidden transition group"
              >
                {/* Photo Placeholder */}
                <div className="h-44 w-full bg-[#F9F7FC] border-b border-gray-100 flex items-center justify-center">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#642D92]/60">
                    Photo Coming Soon
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#642D92]">
                      {committee.type}
                    </p>
                    <h2 className="text-xl font-bold text-[#18191A] group-hover:text-[#3C0258] transition">
                      {committee.name}
                    </h2>
                    <p className="text-sm text-[#555555] leading-relaxed">
                      {committee.summary}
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

      {/* 3. Membership Callout */}
      <section className="bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">Want to Join a Committee?</h2>
            <p className="text-[#DEBFFF] text-base">
              Become a member of the NCNW Manhattan Section to get involved.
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
