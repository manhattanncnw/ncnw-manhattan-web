import { requireDashboardAccess } from '@/lib/auth-guards'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import MediaUploaderClient, {
  type MediaFile,
} from '@/components/MediaUploaderClient'

const FOLDERS = ['flyers', 'gallery', 'social', 'documents']

async function MediaLibraryContent() {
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

  const userRole = (profile?.role ?? 'member') as
    | 'super_admin'
    | 'admin'
    | 'chair'
    | 'member'

  if (userRole === 'member') {
    redirect('/dashboard')
  }

  const allFiles: MediaFile[] = []

  for (const folder of FOLDERS) {
    const { data: listed } = await supabase.storage
      .from('media')
      .list(folder, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })

    if (!listed) continue

    for (const item of listed) {
      if (!item.name || item.name === '.emptyFolderPlaceholder') continue
      const path = `${folder}/${item.name}`
      const {
        data: { publicUrl },
      } = supabase.storage.from('media').getPublicUrl(path)

      allFiles.push({
        name: item.name,
        path,
        publicUrl,
        size: (item.metadata as { size?: number } | null)?.size ?? 0,
        createdAt: item.created_at ?? '',
        mimeType:
          (item.metadata as { mimetype?: string } | null)?.mimetype ?? '',
        category: folder,
      })
    }
  }

  return (
    <MediaUploaderClient initialFiles={allFiles} userRole={userRole} />
  )
}

export default function DashboardMediaPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[#18191A] text-white py-10 px-6">
        <div className="max-w-6xl mx-auto space-y-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DEBFFF] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Photo &amp; Flyer Uploader</h1>
          <p className="text-sm text-gray-300">
            Upload event flyers, program gallery photos, social graphics, and PDFs.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <Suspense
          fallback={
            <div className="p-8 bg-[#F9F7FC] border border-gray-200 rounded-sm text-sm text-[#555555]">
              Loading media library...
            </div>
          }
        >
          <MediaLibraryContent />
        </Suspense>
      </main>
    </div>
  )
}
