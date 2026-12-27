import { requireDashboardAccess } from '@/lib/auth-guards'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SiteContentEditorClient from '@/components/SiteContentEditorClient'

export default async function SiteContentPage() {
  await requireDashboardAccess('exec_only')
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  // Strictly super_admin only — admins and section_admins are redirected
  if (profile?.role !== 'super_admin') {
    redirect('/dashboard')
  }

  const [{ data: rows }, { data: revisions }] = await Promise.all([
    supabase
      .from('site_content')
      .select(
        'key, label, page, content, draft_content, has_unpublished_draft, updated_at'
      )
      .order('page', { ascending: true })
      .order('key', { ascending: true }),
    supabase
      .from('site_content_revisions')
      .select('id, content_key, previous_content, new_content, published_at')
      .order('published_at', { ascending: false })
      .limit(50),
  ])

  return (
    <div className="min-h-screen bg-[#F9F7FC] py-6 px-4">
      <div className="max-w-[1600px] mx-auto">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-[#290049] hover:underline"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-[#290049] mt-1">
              Public Site Content Studio
            </h1>
            <p className="text-xs text-gray-600">
              Super Admin only. Edit in Draft, preview live on the right, then Publish when ready.
            </p>
          </div>
        </div>

        <SiteContentEditorClient
          initialRows={rows ?? []}
          initialRevisions={revisions ?? []}
          userId={user.id}
        />
      </div>
    </div>
  )
}
