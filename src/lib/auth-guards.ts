import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type AccessLevel =
  | 'committee'      // member in a committee, committee chair, or leadership
  | 'chair_or_exec'  // committee chair or leadership
  | 'exec_only'      // executive board / president / super_admin

const EXEC_ROLES = new Set([
  'super_admin',
  'president',
  'exec_board',
  'executive_board',
  'executive_committee',
  'admin',
  'section_admin',
])

const CHAIR_ROLES = new Set([
  ...EXEC_ROLES,
  'committee_chair',
  'chair',
])

export async function requireDashboardAccess(level: AccessLevel) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, committee_name')
    .eq('id', user.id)
    .maybeSingle()

  const role = (profile?.role ?? 'member').toLowerCase().trim()
  const hasCommittee = Boolean(profile?.committee_name?.trim())

  const allowed =
    level === 'exec_only'
      ? EXEC_ROLES.has(role)
      : level === 'chair_or_exec'
        ? CHAIR_ROLES.has(role)
        : CHAIR_ROLES.has(role) || hasCommittee

  if (!allowed) {
    redirect('/dashboard')
  }

  return { user, profile, role, hasCommittee }
}
