import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MemberResourcesClient, {
  type MemberResource,
} from '@/components/MemberResourcesClient'

export default async function MemberResourcesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  const role = (profile?.role ?? 'member').toLowerCase().trim()
  const canManage = [
    'super_admin',
    'admin',
    'section_admin',
    'president',
    'exec_board',
    'executive_board',
  ].includes(role)

  const { data: rows } = await supabase
    .from('member_resources')
    .select('id, title, description, category, url, created_at')
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold uppercase tracking-wider text-[#642D92] hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-[#18191A] mt-2">
          Member Resource Library
        </h1>
        <p className="text-sm text-[#555555] mt-1">
          Read-only access to member bylaws, volunteer guides, meeting recordings, and forms.
        </p>
      </div>

      <div className="bg-[#F3E8FF] rounded-sm p-6 border border-[#E9D5FF]">
        <MemberResourcesClient
          initialResources={(rows as MemberResource[]) ?? []}
          canManage={canManage}
          userId={user.id}
        />
      </div>
      </div>
    </div>
  )
}
