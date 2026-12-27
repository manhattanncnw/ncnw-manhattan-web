import EventRsvpsClient from '@/components/EventRsvpsClient'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import FormLinksManagerClient, {
  type FormLinkItem,
} from '@/components/FormLinksManagerClient'

const STANDING_COMMITTEES = [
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

async function FormsContent() {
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
    redirect('/dashboard')
  }

  const { data: links } = await supabase
    .from('form_links')
    .select(
      'id, title, url, category, committee_name, description, visibility, is_active, created_at'
    )
    .order('created_at', { ascending: false })

  const [{ data: rsvpEvents }, { data: eventRsvps }, { data: attendeeProfiles }] = await Promise.all([
    supabase
      .from('events')
      .select('id, title, event_date, location')
      .order('event_date', { ascending: true })
      .limit(25),
    supabase
      .from('event_rsvps')
      .select('event_id, user_id, status'),
    supabase
      .from('profiles')
      .select('id, full_name, email'),
  ])

  return (
    <>
      <FormLinksManagerClient
      initialLinks={(links as FormLinkItem[]) ?? []}
      userRole={userRole}
      userCommittee={profile?.committee_name ?? null}
      committees={STANDING_COMMITTEES}
    />
      <EventRsvpsClient
        events={rsvpEvents ?? []}
        initialRsvps={eventRsvps ?? []}
        profiles={attendeeProfiles ?? []}
        userId={user.id}
      />
    </>
  )
}

export default function DashboardFormsPage() {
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
          <h1 className="text-3xl font-bold">Survey &amp; Form Links</h1>
          <p className="text-sm text-gray-300">
            Manage external RSVP, volunteer, feedback, and member survey form links.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <Suspense
          fallback={
            <div className="p-8 bg-[#F9F7FC] border border-gray-200 rounded-sm text-sm text-[#555555]">
              Loading form links...
            </div>
          }
        >
          <FormsContent />
        </Suspense>
      </main>
    </div>
  )
}
