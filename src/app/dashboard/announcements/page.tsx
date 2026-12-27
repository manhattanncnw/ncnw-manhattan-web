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

  const { data: rows } = await supabase
    .from('announcements')
    .select('id, title, body, category, is_pinned, created_at')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  return (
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

      <AnnouncementsBoardClient
        initialAnnouncements={(rows as Announcement[]) ?? []}
        canManage={canManage}
        userId={user.id}
      />
    </div>
  )
}
