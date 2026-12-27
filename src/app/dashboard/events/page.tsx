import { requireDashboardAccess } from '@/lib/auth-guards'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import EventsCommandCenterClient, {
  type ManagedEvent,
} from '@/components/EventsCommandCenterClient'

const STANDING_COMMITTEES = [
  'National Event',
  'Executive Committee',
  'Program Committee',
  'Good Health WINS',
  'Membership',
  'YACA',
  'Social Justice',
  'Community Service',
  'Resource Development',
  'International Affairs',
  'Website and Social Media',
  'Bylaws',
  'Audit',
]

async function EventsHubContent() {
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
    .single()

  const userRole = (profile?.role ?? 'member') as
    | 'super_admin'
    | 'admin'
    | 'chair'
    | 'member'

  if (userRole === 'member') {
    redirect('/dashboard/calendar')
  }

  const { data: events } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
    )
    .order('event_date', { ascending: true })

  return (
    <EventsCommandCenterClient
      initialEvents={(events as ManagedEvent[]) ?? []}
      userRole={userRole}
      userCommittee={profile?.committee_name ?? null}
      committees={STANDING_COMMITTEES}
    />
  )
}

export default function DashboardEventsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[#18191A] text-white py-10 px-6">
        <div className="max-w-6xl mx-auto space-y-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DEBFFF] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Events &amp; Proposals Hub</h1>
          <p className="text-sm text-gray-300">
            Manage section events, review pending proposals, and schedule recurring workshops.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <Suspense
          fallback={
            <div className="p-8 bg-[#F9F7FC] border border-gray-200 rounded-sm text-sm text-[#555555]">
              Loading events hub...
            </div>
          }
        >
          <EventsHubContent />
        </Suspense>
      </main>
    </div>
  )
}
