import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SiteContentEditorClient from '@/components/SiteContentEditorClient'

export default async function SiteContentPage() {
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

  const { data: rows } = await supabase
    .from('site_content')
    .select('key, label, page, content, updated_at')
    .order('page', { ascending: true })
    .order('key', { ascending: true })

  return (
    <div className="min-h-screen bg-[#F9F7FC] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#290049] hover:underline"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-[#290049] mt-2">
            Public Site Content
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Super Admin only. Edit public copy for the Home, About, and Membership pages.
          </p>
        </div>

        <SiteContentEditorClient
          initialRows={rows ?? []}
          userId={user.id}
        />
      </div>
    </div>
  )
}