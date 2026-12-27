import { requireDashboardAccess } from '@/lib/auth-guards'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SiteMediaManagerClient, {
  LibraryFile,
} from '@/components/SiteMediaManagerClient'

const FOLDERS = ['flyers', 'programs', 'social']

export default async function SiteMediaPage() {
  await requireDashboardAccess('exec_only')
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') redirect('/dashboard')

  const [{ data: exec }, { data: programMedia }] = await Promise.all([
    supabase
      .from('executive_committee')
      .select('id, sort_order, role_title, name, bio, photo_url')
      .order('sort_order', { ascending: true }),
    supabase
      .from('program_media')
      .select('id, program_slug, slot, photo_url, caption')
      .order('program_slug', { ascending: true })
      .order('slot', { ascending: true }),
  ])

  const libraryFiles: LibraryFile[] = []
  for (const folder of FOLDERS) {
    const { data: listed } = await supabase.storage
      .from('media')
      .list(folder, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
    if (!listed) continue
    for (const item of listed) {
      if (item.name === '.emptyFolderPlaceholder') continue
      const path = `${folder}/${item.name}`
      const {
        data: { publicUrl },
      } = supabase.storage.from('media').getPublicUrl(path)
      libraryFiles.push({ name: item.name, path, folder, publicUrl })
    }
  }

  return (
    <div className="min-h-screen bg-[#F9F7FC] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#290049] hover:underline"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#290049] mt-2">
            Executive Committee &amp; Program Photos
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Super Admin only. Upload new images or pick directly from your Photo &amp; Flyer Uploader library.
          </p>
        </div>

        <SiteMediaManagerClient
          initialExec={exec ?? []}
          initialProgramMedia={programMedia ?? []}
          libraryFiles={libraryFiles}
          userId={user.id}
        />
      </div>
    </div>
  )
}
