import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import MemberCalendarClient, {
  type CalendarEvent,
} from '@/components/MemberCalendarClient'

async function CalendarContent() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, committee_name')
    .eq('id', user.id)
    .maybeSingle()

  const isSuperAdmin =
    (user.email || '').toLowerCase() === 'techmanhattanncnw@gmail.com' ||
    ((profile?.role as string | undefined) || '').toLowerCase() === 'super_admin'

  const userRole = (
    isSuperAdmin
      ? 'super_admin'
      : ((profile?.role as string | undefined) || 'member').toLowerCase()
  ) as 'super_admin' | 'admin' | 'chair' | 'member'
  const userCommittee = (profile?.committee_name as string | null) ?? null

  const { data: eventRows } = await supabase
    .from('events')
    .select('id, title, description, event_date, end_date, location, committee_name, visibility, status, created_by')
    .order('event_date', { ascending: true })

  const { data: rsvpRows } = await supabase
    .from('event_rsvps')
    .select('event_id, user_id, status')

  const rsvpCounts = new Map<string, number>()
  const userRsvps = new Set<string>()

  for (const row of rsvpRows ?? []) {
    if (row.status === 'going') {
      rsvpCounts.set(row.event_id, (rsvpCounts.get(row.event_id) ?? 0) + 1)
      if (row.user_id === user.id) {
        userRsvps.add(row.event_id)
      }
    }
  }

  const initialEvents: CalendarEvent[] = (eventRows ?? []).map((ev) => ({
    id: ev.id,
    title: ev.title,
    description: ev.description,
    event_date: ev.event_date,
    end_date: (ev as { end_date?: string | null }).end_date ?? null,
    location: ev.location,
    committee_name: ev.committee_name,
    visibility: ev.visibility || 'members_only',
    status: ev.status,
    created_by: ev.created_by,
    rsvp_count: rsvpCounts.get(ev.id) ?? 0,
    user_rsvped: userRsvps.has(ev.id),
  }))

  return (
    <MemberCalendarClient
      initialEvents={initialEvents}
      userId={user.id}
      userRole={userRole}
      userCommittee={userCommittee}
    />
  )
}

function CalendarFallback() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-64 bg-gray-100 rounded-sm animate-pulse" />
      ))}
    </div>
  )
}

export default function MemberCalendarPage() {
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#DEBFFF] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Member Calendar &amp; RSVPs
            </h1>
            <p className="text-sm sm:text-base text-[#B9B9B9]">
              Committee meetings, workshops, and section events.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <Suspense fallback={<CalendarFallback />}>
          <CalendarContent />
        </Suspense>
      </section>
    </main>
  )
}
