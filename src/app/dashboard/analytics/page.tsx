import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: events }, { data: rsvps }] = await Promise.all([
    supabase
      .from('events')
      .select('id, title, event_date, location')
      .order('event_date', { ascending: true }),
    supabase
      .from('event_rsvps')
      .select('id, event_id, user_id, status, created_at')
      .order('created_at', { ascending: true }),
  ])

  const allRsvps = rsvps ?? []
  const allEvents = events ?? []

  const totalGoing = allRsvps.filter((r) => r.status === 'going').length
  const totalMaybe = allRsvps.filter((r) => r.status === 'maybe').length
  const totalNotGoing = allRsvps.filter((r) => r.status === 'not_going').length
  const uniqueMembers = new Set(allRsvps.map((r) => r.user_id)).size

  const perEvent = allEvents.map((ev) => {
    const evRsvps = allRsvps.filter((r) => r.event_id === ev.id)
    const going = evRsvps.filter((r) => r.status === 'going').length
    const maybe = evRsvps.filter((r) => r.status === 'maybe').length
    const notGoing = evRsvps.filter((r) => r.status === 'not_going').length
    return {
      ...ev,
      going,
      maybe,
      notGoing,
      total: going + maybe + notGoing,
    }
  })

  const maxGoing = Math.max(1, ...perEvent.map((e) => e.going))

  return (
    <div className="min-h-screen bg-[#F9F7FC] py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#290049] hover:underline"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#290049] mt-2">
            RSVP &amp; Engagement Analytics
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Live attendance counts pulled from local event RSVPs.
          </p>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-md p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Total Going
            </p>
            <p className="text-3xl font-bold text-[#290049] mt-1">
              {totalGoing}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-md p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Maybe
            </p>
            <p className="text-3xl font-bold text-amber-600 mt-1">
              {totalMaybe}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-md p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Not Going
            </p>
            <p className="text-3xl font-bold text-gray-600 mt-1">
              {totalNotGoing}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-md p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Unique Members
            </p>
            <p className="text-3xl font-bold text-[#642D92] mt-1">
              {uniqueMembers}
            </p>
          </div>
        </div>

        {/* Per-Event Breakdown */}
        <div className="bg-white border border-gray-200 rounded-md p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-[#290049]">
            Attendance by Event
          </h2>

          {perEvent.length === 0 ? (
            <p className="text-xs text-gray-500">
              No events yet. Once members RSVP on /dashboard/forms, charts will appear here.
            </p>
          ) : (
            <div className="space-y-4">
              {perEvent.map((ev) => (
                <div key={ev.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-gray-900">
                      {ev.title}
                    </span>
                    <span className="text-xs text-gray-600">
                      <strong className="text-green-700">{ev.going} going</strong>
                      {' · '}
                      <strong className="text-amber-600">{ev.maybe} maybe</strong>
                      {' · '}
                      <span>{ev.notGoing} not going</span>
                    </span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#642D92] rounded-full transition-all"
                      style={{
                        width: `${Math.round((ev.going / maxGoing) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
