import { requireDashboardAccess } from '@/lib/auth-guards'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ExecutiveApprovalsClient, {
  type ApprovalItem,
} from '@/components/ExecutiveApprovalsClient'

async function ApprovalsContent() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  const role = profile?.role ?? 'member'
  const isExecutive =
    role === 'super_admin' ||
    role === 'admin' ||
    role === 'section_admin'

  if (!isExecutive) {
    redirect('/dashboard')
  }

  const { data: items } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, end_date, location, registration_link, committee_name, visibility, status'
    )
    .in('status', ['pending_approval', 'draft', 'published'])
    .order('event_date', { ascending: true })

  return (
    <ExecutiveApprovalsClient
      initialItems={(items as ApprovalItem[]) ?? []}
      reviewerName={profile?.full_name || 'Executive Admin'}
    />
  )
}

export default function DashboardApprovalsPage() {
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
          <h1 className="text-3xl font-bold">Executive Approval Queue</h1>
          <p className="text-sm text-gray-300">
            Preview pending committee drafts, approve and publish events, or request revisions with feedback.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <Suspense
          fallback={
            <div className="p-8 bg-[#F9F7FC] border border-gray-200 rounded-sm text-sm text-[#555555]">
              Loading approval queue...
            </div>
          }
        >
          <ApprovalsContent />
        </Suspense>
      </main>
    </div>
  )
}
