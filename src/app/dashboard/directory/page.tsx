import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MemberDirectoryClient, {
  type DirectoryMember,
} from '@/components/MemberDirectoryClient'

export default async function MemberDirectoryPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: rows } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, committee_name, avatar_url')
    .order('full_name', { ascending: true })

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold uppercase tracking-wider text-[#642D92] hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-[#18191A] mt-2">
          Member Directory
        </h1>
        <p className="text-sm text-[#555555] mt-1">
          Searchable contact list of all NCNW Manhattan Section members.
        </p>
      </div>

      <MemberDirectoryClient members={(rows as DirectoryMember[]) ?? []} />
      </div>
    </div>
  )
}
