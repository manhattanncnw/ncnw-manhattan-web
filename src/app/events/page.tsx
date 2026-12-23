import { Suspense } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

interface PublicEvent {
  id: string
  title: string
  description: string
  event_date: string
  location: string
  is_public_venue: boolean
  registration_link: string | null
  committees: { name: string } | null
}

async function EventsList() {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, location, is_public_venue, registration_link, committees(name)'
    )
    .eq('status', 'published')
    .order('event_date', { ascending: true })

  const upcomingEvents = (events as PublicEvent[] | null) ?? []

  if (upcomingEvents.length === 0) {
    return (
      <div className="border-2 border-dashed border-[#642D92]/30 bg-[#F9F7FC] rounded-sm p-12 text-center space-y-3">
        <h2 className="text-2xl font-bold text-[#3C0258]">New Events Coming Soon</h2>
        <p className="text-base text-[#555555] max-w-md mx-auto">
          Our committees are planning upcoming meetings, workshops, and community service
          events. Check back soon or sign in to the Member Portal for updates.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {upcomingEvents.map((event) => {
        const formattedDate = new Date(event.event_date).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })

        return (
          <article
            key={event.id}
            className="bg-white border border-gray-200 rounded-sm p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-2.5">
              {event.committees?.name && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#642D92]">
                  {event.committees.name}
                </p>
              )}
              <h2 className="text-xl font-bold text-[#18191A]">{event.title}</h2>
              <p className="text-sm font-medium text-[#3C0258]">{formattedDate}</p>
              <p className="text-sm text-[#555555] leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-3 text-sm">
              {/* Venue Privacy Shield */}
              {event.is_public_venue ? (
                <p className="text-[#333333] font-medium">{event.location}</p>
              ) : (
                <div className="bg-[#F9F7FC] border border-[#642D92]/20 rounded-sm p-3 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#642D92]">
                    Private Venue
                  </p>
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-[#3C0258] hover:underline"
                  >
                    Sign in to view venue address &rarr;
                  </Link>
                </div>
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

function EventsFallback() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="bg-white border border-gray-200 rounded-sm p-6 h-64 animate-pulse"
        />
      ))}
    </div>
  )
}

export default function EventsPage() {
  return (
    <main className="bg-white text-[#333333]">
      {/* 1. Charcoal Header Banner */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Events Calendar
            </h1>
            <p className="text-lg text-[#B9B9B9]">
              Upcoming meetings, workshops, and community service events. Private venue
              addresses are visible to signed-in members.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Events Listing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Suspense fallback={<EventsFallback />}>
          <EventsList />
        </Suspense>
      </section>

      {/* 3. Member Portal Callout */}
      <section className="bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Looking for Private Meeting Details?
            </h2>
            <p className="text-[#DEBFFF] text-base">
              Sign in to the Member Portal to view protected venue addresses and RSVPs.
            </p>
          </div>
          <Link
            href="/login"
            className="shrink-0 px-7 py-3.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
          >
            Member Login
          </Link>
        </div>
      </section>
    </main>
  )
}
