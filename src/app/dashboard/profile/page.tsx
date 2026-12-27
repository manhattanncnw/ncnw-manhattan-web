import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PersonalProfileClient, {
  type ProfileData,
} from '@/components/PersonalProfileClient'

export default async function PersonalProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, committee_name')
    .eq('id', user.id)
    .maybeSingle()

  const initialProfile: ProfileData = {
    id: user.id,
    full_name: profile?.full_name ?? '',
    email: profile?.email ?? user.email ?? '',
    role: profile?.role ?? 'member',
    committee_name: profile?.committee_name ?? null,
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold uppercase tracking-wider text-[#642D92] hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-[#18191A] mt-2">
          Personal Profile
        </h1>
        <p className="text-sm text-[#555555] mt-1">
          Manage your display name and view your section role and committee assignment.
        </p>
      </div>

      <PersonalProfileClient initialProfile={initialProfile} />
    </div>
  )
}
