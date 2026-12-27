import { requireDashboardAccess } from '@/lib/auth-guards'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ConfidentialVaultClient, {
  type VaultFile,
} from '@/components/ConfidentialVaultClient'

async function VaultContent() {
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

  const role = profile?.role ?? 'member'
  const isExecutive =
    role === 'super_admin' ||
    role === 'admin' ||
    role === 'section_admin'

  // Determine which confidential folders the user can access
  const allowedFolders: Array<'bylaws' | 'audit'> = []

  if (isExecutive) {
    allowedFolders.push('bylaws', 'audit')
  } else {
    const { data: memberships } = await supabase
      .from('committee_memberships')
      .select('committees ( slug )')
      .eq('user_id', user.id)

    const slugs = (memberships ?? [])
      .map((m) => {
        const c = m.committees as { slug?: string } | { slug?: string }[] | null
        if (Array.isArray(c)) return c[0]?.slug
        return c?.slug
      })
      .filter(Boolean) as string[]

    if (slugs.includes('bylaws')) allowedFolders.push('bylaws')
    if (slugs.includes('audit')) allowedFolders.push('audit')
  }

  if (allowedFolders.length === 0) {
    redirect('/dashboard')
  }

  const initialFiles: VaultFile[] = []

  for (const folder of allowedFolders) {
    const { data } = await supabase.storage
      .from('confidential-vault')
      .list(folder, {
        limit: 100,
        sortBy: { column: 'updated_at', order: 'desc' },
      })

    for (const item of data ?? []) {
      if (item.name && item.name !== '.emptyFolderPlaceholder') {
        initialFiles.push({
          name: item.name,
          folder,
          path: `${folder}/${item.name}`,
          size: (item.metadata as { size?: number } | null)?.size ?? null,
          updated_at: item.updated_at ?? null,
        })
      }
    }
  }

  return (
    <ConfidentialVaultClient
      initialFiles={initialFiles}
      allowedFolders={allowedFolders}
      userRole={role}
    />
  )
}

export default function DashboardVaultPage() {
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
          <h1 className="text-3xl font-bold">Confidential Governance Vault</h1>
          <p className="text-sm text-gray-300">
            Secure, signed-URL storage strictly for Bylaws Committee amendments, Audit Committee records, and Section Admins.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <Suspense
          fallback={
            <div className="p-8 bg-[#F9F7FC] border border-gray-200 rounded-sm text-sm text-[#555555]">
              Loading confidential vault...
            </div>
          }
        >
          <VaultContent />
        </Suspense>
      </main>
    </div>
  )
}
