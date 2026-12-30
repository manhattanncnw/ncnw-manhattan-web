import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AnnouncementsBoardClient, {
  type Announcement,
} from '@/components/AnnouncementsBoardClient'

export default async function AnnouncementsPage() {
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

  const { data: directRows } = await supabase
    .from('announcements')
    .select('id, title, body, category, is_pinned, created_at')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  const { data: committeeRows } = await supabase
    .from('content')
    .select('id, title, body, committee_name, created_at, published_at')
    .eq('status', 'published')
    .eq('audience', 'all_members')
    .order('published_at', { ascending: false })

  const rows: Announcement[] = [
    ...((directRows as Announcement[]) ?? []),
    ...(committeeRows ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      category: item.committee_name ?? 'Committee Update',
      is_pinned: false,
      created_at: item.published_at ?? item.created_at,
    })),
  ].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold uppercase tracking-wider text-[#642D92] hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-[#18191A] mt-2">
          Announcement Board
        </h1>
        <p className="text-sm text-[#555555] mt-1">
          Section updates, meeting reminders, dues deadlines, and state coalition alerts.
        </p>
      </div>

      <div className="bg-[#C084FC]/45 rounded-sm p-6">
        <AnnouncementsBoardClient
          initialAnnouncements={rows}
          canManage={canManage}
          userId={user.id}
        />
      </div>
      </div>
    </div>
  )
}
