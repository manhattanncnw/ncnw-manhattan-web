import { createClient } from '@/lib/supabase/server'

export async function getSiteContentMap(options?: {
  preview?: boolean
}): Promise<Record<string, string>> {
  const supabase = await createClient()
  let useDraft = false

  if (options?.preview) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      if (profile?.role === 'super_admin') {
        useDraft = true
      }
    }
  }

  const { data } = await supabase
    .from('site_content')
    .select('key, content, draft_content')

  const map: Record<string, string> = {}
  for (const row of data ?? []) {
    map[row.key] = useDraft
      ? (row.draft_content ?? row.content)
      : row.content
  }
  return map
}
