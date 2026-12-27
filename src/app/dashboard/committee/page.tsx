import { requireDashboardAccess } from '@/lib/auth-guards'
import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, FolderKanban, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { STANDING_COMMITTEES } from '@/lib/committees'

async function CommitteeList() {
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

  const userRole = profile?.role || 'member'
  const userCommittee = profile?.committee_name || null
  const isAdmin = userRole === 'super_admin' || userRole === 'admin'

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {STANDING_COMMITTEES.map((committee) => {
        const isMyCommittee =
          userCommittee?.toLowerCase() === committee.name.toLowerCase()
        const canManage = isAdmin || (userRole === 'chair' && isMyCommittee)

        return (
          <Link
            key={committee.slug}
            href={`/dashboard/committee/${committee.slug}`}
            className="bg-white border border-gray-200 hover:border-[#642D92] rounded-sm p-6 flex flex-col justify-between space-y-4 transition group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <FolderKanban className="w-5 h-5 text-[#642D92]" />
                <div className="flex items-center gap-1.5">
                  {committee.isConfidential && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-amber-50 text-amber-800">
                      <Lock className="w-3 h-3" />
                      Restricted
                    </span>
                  )}
                  {canManage && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#DEBFFF]/60 text-[#3C0258]">
                      {isAdmin ? 'Admin' : 'Chair'}
                    </span>
                  )}
                </div>
              </div>
              <h2 className="text-lg font-bold text-[#18191A] group-hover:text-[#3C0258]">
                {committee.name}
              </h2>
              <p className="text-sm text-[#555555] leading-relaxed">
                {committee.description}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#642D92]">
              Open Workspace →
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export default function CommitteesIndexPage() {
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DEBFFF] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Committee Workspaces</h1>
          <p className="text-sm text-[#B9B9B9]">
            Role-scoped workspaces for standing committees, draft updates, and approval
            workflows.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex-1">
        <Suspense
          fallback={<div className="h-96 bg-gray-100 rounded-sm animate-pulse" />}
        >
          <CommitteeList />
        </Suspense>
      </section>
    </main>
  )
}
