import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { COMMITTEES } from '@/lib/committees'

interface CommitteeEvent {
  id: string
  title: string
  description: string
  event_date: string
  location: string | null
  registration_link: string | null
  committees: { name: string } | null
}

export function generateStaticParams() {
  return COMMITTEES.map((committee) => ({
    slug: committee.slug,
  }))
}

async function CommitteeEvents({ committeeName }: { committeeName: string }) {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, location, registration_link, committees(name)'
    )
    .eq('status', 'published')
    .order('event_date', { ascending: true })

  const matchingEvents = ((events as CommitteeEvent[] | null) ?? []).filter(
    (event) =>
      event.committees?.name?.toLowerCase().includes(committeeName.toLowerCase()) ||
      committeeName.toLowerCase().includes(event.committees?.name?.toLowerCase() ?? '___')
  )

  if (matchingEvents.length === 0) {
    return (
      <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-10 text-center space-y-2">
        <h3 className="text-xl font-bold text-[#3C0258]">No Upcoming Events Yet</h3>
        <p className="text-sm text-[#555555]">
          Check the{' '}
          <Link href="/events" className="text-[#642D92] font-semibold hover:underline">
            full Events Calendar
          </Link>{' '}
          for section-wide updates.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {matchingEvents.map((event) => {
        const formattedDate = new Date(event.event_date).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })

        return (
          <article
            key={event.id}
            className="bg-white border border-gray-200 rounded-sm p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-[#18191A]">{event.title}</h3>
              <p className="text-sm font-medium text-[#3C0258]">{formattedDate}</p>
              <p className="text-sm text-[#555555] leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-3 text-sm">
              {event.location && (
                <p className="text-[#333333] font-medium">{event.location}</p>
              )}
              {event.registration_link && (
                <a
                  href={event.registration_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full py-2.5 px-4 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold rounded-sm transition"
                >
                  Register / RSVP
                </a>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

export default async function CommitteeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const committee = COMMITTEES.find((item) => item.slug === slug)

  if (!committee) {
    notFound()
  }

  return (
    <main className="bg-white text-[#333333]">
      {/* 1. Charcoal Header */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-4">
          <Link
            href="/committees"
            className="inline-block text-sm font-semibold text-[#DEBFFF] hover:underline"
          >
            &larr; Back to All Committees
          </Link>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DEBFFF]">
            {committee.type}
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            {committee.name}
          </h1>
          <p className="text-lg text-[#B9B9B9] max-w-2xl">{committee.summary}</p>
        </div>
      </section>

      {/* 2. Photos Placeholder Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#18191A]">
          Photos &amp; Highlights
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-56 bg-[#F9F7FC] border-2 border-dashed border-[#642D92]/25 rounded-sm flex items-center justify-center"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-[#642D92]/60">
                Photo Slot {slot}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Committee Events */}
      <section className="bg-[#F9F7FC] border-t border-gray-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18191A]">
            Upcoming {committee.name} Events
          </h2>
          <Suspense
            fallback={
              <div className="h-44 bg-white border border-gray-200 rounded-sm animate-pulse" />
            }
          >
            <CommitteeEvents committeeName={committee.name} />
          </Suspense>
        </div>
      </section>
    </main>
  )
}
