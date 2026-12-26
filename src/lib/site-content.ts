// src/lib/site-content.ts
import { createClient } from '@/lib/supabase/server' // or your server supabase helper

export async function getSiteContentMap(): Promise<Record<string, string>> {
  const supabase = await createClient()
  const { data } = await supabase.from('site_content').select('key, content')
  const map: Record<string, string> = {}
  for (const row of data ?? []) {
    map[row.key] = row.content
  }
  return map
}