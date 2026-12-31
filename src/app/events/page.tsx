import { Suspense } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PublicCalendarClient, {
  type PublicCalendarEvent,
} from '@/components/PublicCalendarClient'

async function EventsList() {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, end_date, location, registration_link, committee_name'
    )
    .eq('status', 'published')
    .or('visibility.eq.public,committee_name.eq.National Event')
    .gte('event_date', new Date(new Date().setHours(0, 0, 0, 0)).toISOString())
    .order('event_date', { ascending: true })

  const upcomingEvents = (events as PublicCalendarEvent[] | null) ?? []

  return <PublicCalendarClient events={upcomingEvents} />
}

function EventsFallback() {
  return <div className="h-96 bg-gray-100 rounded-sm animate-pulse" />
}

export default function EventsPage() {
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Events Calendar
          </h1>
          <p className="text-sm sm:text-base text-[#B9B9B9] max-w-2xl">
            Upcoming meetings, workshops, and community service events for the NCNW
            Manhattan Section.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <Suspense fallback={<EventsFallback />}>
          <EventsList />
        </Suspense>
      </section>

      <section className="bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold">Ready to Get Involved?</h2>
            <p className="text-sm text-[#DEBFFF]">
              Sign in to the Member Portal for committee updates and RSVPs.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-6 py-3 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-sm font-semibold rounded-sm transition shrink-0"
          >
            Member Login
          </Link>
        </div>
      </section>
    </main>
  )
}
