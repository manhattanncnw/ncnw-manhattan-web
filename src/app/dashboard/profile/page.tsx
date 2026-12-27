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
    .select('id, full_name, email, avatar_url, birthday')
    .eq('id', user.id)
    .maybeSingle()

  const initialProfile: ProfileData = {
    id: user.id,
    full_name: profile?.full_name ?? '',
    email: profile?.email ?? user.email ?? '',
    avatar_url: profile?.avatar_url ?? null,
    birthday: profile?.birthday ?? null,
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold uppercase tracking-wider text-[#642D92] hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-[#18191A] mt-2">
          Edit Profile
        </h1>
        <p className="text-sm text-[#555555] mt-1">
          Update your profile photo, display name, and birthday.
        </p>
      </div>

      <PersonalProfileClient initialProfile={initialProfile} />
    </div>
  )
}
