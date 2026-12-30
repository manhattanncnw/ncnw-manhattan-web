import { requireDashboardAccess } from '@/lib/auth-guards'
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCommitteeBySlug } from '@/lib/committees'
import CommitteeWorkspaceClient, {
  type CommitteeEventPreview,
  type ContentItem,
} from '@/components/CommitteeWorkspaceClient'

async function WorkspaceContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const committee = getCommitteeBySlug(slug)
  if (!committee) notFound()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, committee_name')
    .eq('id', user.id)
    .single()

  const userRole = (profile?.role || 'member') as
    | 'super_admin'
    | 'admin'
    | 'chair'
    | 'member'
  const userCommittee = profile?.committee_name || null

  const { data: contentRows } = await supabase
    .from('content')
    .select('id, title, body, status, committee_name, created_at, published_at, audience')
    .ilike('committee_name', committee.name)
    .order('created_at', { ascending: false })

  const { data: eventRows } = await supabase
    .from('events')
    .select('id, title, event_date, location, visibility')
    .ilike('committee_name', committee.name)
    .order('event_date', { ascending: true })
    .limit(6)

  return (
    <>
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-3">
          <Link
            href="/dashboard/committee"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DEBFFF] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Committees
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">{committee.name}</h1>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex-1">
        <CommitteeWorkspaceClient
          committeeName={committee.name}
          committeeDescription={committee.description}
          isConfidential={Boolean(committee.isConfidential)}
          initialContent={(contentRows as ContentItem[] | null) ?? []}
          upcomingEvents={(eventRows as CommitteeEventPreview[] | null) ?? []}
          userId={user.id}
          userRole={userRole}
          userCommittee={userCommittee}
        />
      </section>
    </>
  )
}

function WorkspaceFallback() {
  return (
    <>
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-3">
          <div className="h-4 w-28 bg-white/10 rounded-sm animate-pulse" />
          <div className="h-9 w-64 bg-white/10 rounded-sm animate-pulse" />
        </div>
      </section>
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex-1">
        <div className="h-96 bg-gray-100 rounded-sm animate-pulse" />
      </section>
    </>
  )
}

export default function CommitteeWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      <Suspense fallback={<WorkspaceFallback />}>
        <WorkspaceContent params={params} />
      </Suspense>
    </main>
  )
}
