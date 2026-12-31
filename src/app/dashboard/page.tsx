import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {UserCircle, Users, BookOpen, Calendar,
  FileUp,
  FolderKanban,
  Link2,
  PlusSquare,
  ShieldCheck,
  UserCheck,
  Lock,} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import SignOutButton from '@/components/SignOutButton'

const SUPER_ADMIN_EMAILS = ['techmanhattanncnw@gmail.com']

interface MemberProfile {
  avatar_url?: string | null
  full_name?: string | null
  email?: string | null
  role?: string | null
  membership_status?: string | null
  membership_tier?: string | null
  is_financial?: boolean | null
  committee_name?: string | null
}

async function DashboardContent() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profileRow } = await supabase
    .from('profiles')
    .select('*, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  const profile = (profileRow as MemberProfile | null) ?? null
  const normalizedRole = (profile?.role ?? 'member').toLowerCase().trim()
  const isExec = ['super_admin', 'president', 'exec_board', 'executive_board', 'executive_committee', 'admin', 'section_admin'].includes(normalizedRole)
  const isChair = isExec || ['committee_chair', 'chair'].includes(normalizedRole)
  const canAccessCommittee = isChair || Boolean(profile?.committee_name?.trim())

  const { data: directAnnouncements } = await supabase
    .from('announcements')
    .select('id, title, body, category, is_pinned, created_at')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(4)

  const { data: committeeAnnouncements } = await supabase
    .from('content')
    .select('id, title, body, committee_name, created_at, published_at')
    .eq('status', 'published')
    .eq('audience', 'all_members')
    .order('published_at', { ascending: false })
    .limit(4)

  const latestAnnouncements = [
    ...(directAnnouncements ?? []),
    ...(committeeAnnouncements ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      category: item.committee_name ?? 'Committee Update',
      is_pinned: false,
      created_at: item.published_at ?? item.created_at,
    })),
  ]
    .sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
    .slice(0, 4)

  const { data: myRsvpRows } = await supabase
    .from('event_rsvps')
    .select('event_id')
    .eq('user_id', user.id)

  const myRsvpEventIds = (myRsvpRows ?? []).map((r) => r.event_id).filter(Boolean)
  const startOfTodayIso = new Date(new Date().setHours(0, 0, 0, 0)).toISOString()

  const { data: upcomingRsvpEvents } = myRsvpEventIds.length > 0
    ? await supabase
        .from('events')
        .select('id, title, event_date, location')
        .in('id', myRsvpEventIds)
        .gte('event_date', startOfTodayIso)
        .order('event_date', { ascending: true })
        .limit(5)
    : { data: [] }
  const metadata = user.user_metadata ?? {}

  const email = profile?.email || user.email || '—'
  const isSuperAdmin =
    SUPER_ADMIN_EMAILS.includes(email.toLowerCase()) ||
    (profile?.role || '').toLowerCase() === 'super_admin'

  const fullName =
    profile?.full_name ||
    (metadata.full_name as string | undefined) ||
    (metadata.name as string | undefined) ||
    email.split('@')[0] ||
    'Member'

  const role = isSuperAdmin
    ? 'super_admin'
    : (profile?.role || (metadata.role as string | undefined) || 'member').toLowerCase()

  const membershipTier = (
    profile?.membership_tier ||
    (metadata.membership_tier as string | undefined) ||
    ''
  ).toLowerCase()

  const committeeName =
    profile?.committee_name || (metadata.committee_name as string | undefined) || null

  // Anyone with login access has already been verified as financial both nationally & locally
  const isFinancial =
    profile?.is_financial ??
    (profile?.membership_status
      ? profile.membership_status.toLowerCase() === 'active'
      : true)

  // Tags: ONLY Life Member / Legacy Life Member + the committee they are in
  const badges: { label: string; style: string }[] = []

  if (membershipTier.includes('legacy')) {
    badges.push({
      label: 'Legacy Life Member',
      style: 'bg-[#DEBFFF] text-[#3C0258]',
    })
  } else if (membershipTier.includes('life')) {
    badges.push({
      label: 'Life Member',
      style: 'bg-[#DEBFFF] text-[#3C0258]',
    })
  }

  if (committeeName) {
    badges.push({
      label: committeeName,
      style: 'bg-[#642D92] text-white',
    })
  }

  // Keep role checks under the hood to unlock CMS workspace tiles
  const isExecutive = isSuperAdmin || role === 'admin' || role === 'section_admin'
  const isVaultAuthorized =
    isSuperAdmin ||
    role === 'admin' ||
    role === 'section_admin'
  const isAdminOrChair =
    isSuperAdmin ||
    role === 'admin' ||
    role === 'section_admin' ||
    role === 'chair' ||
    role === 'committee_chair' ||
    role === 'co_chair'

  const workspaceModules = [
    {
      title: 'Member Directory',
      description: 'Browse and search all Manhattan Section members, roles, and committees.',
      href: '/dashboard/directory',
      icon: Users,
      status: 'Open',
      enabled: true,
    },
    {
      title: 'Member Resource Library',
      description: 'Read-only access to member bylaws, volunteer guides, meeting recordings, and forms.',
      href: '/dashboard/resources',
      icon: BookOpen,
      status: 'Open',
      enabled: true,
    },
    {
      title: 'Member Calendar & RSVPs',
      description: 'View unlocked event locations and manage interactive RSVP rosters.',
      href: '/dashboard/calendar',
      status: '',
      icon: Calendar,
      enabled: true,
    },
    {
      title: 'Committee Workspace',
      description: 'Role-scoped workspace for standing committees and section records.',
      href: '/dashboard/committee',
      status: '',
      icon: FolderKanban,
      enabled: isAdminOrChair,
    },
    {
      title: 'Event & Workshop Builder',
      description: 'Create and publish section events, workshops, and service projects.',
      href: '/dashboard/events',
      status: '',
      icon: PlusSquare,
      enabled: isAdminOrChair,
    },
    {
      title: 'Photo & Flyer Uploader',
      description: 'Upload event flyers and program gallery photos.',
      href: '/dashboard/media',
      status: '',
      icon: FileUp,
      enabled: isAdminOrChair,
    },
    {
      title: 'RSVP and Tracker',
      description: 'Track local event RSVPs, attendance rosters, and future section trackers.',
      href: '/dashboard/forms',
      status: '',
      icon: Link2,
      enabled: isAdminOrChair,
    },
    {
      title: 'Executive Approval Queue',
      description: 'Preview pending committee drafts, approve and publish events, or request revisions.',
      href: '/dashboard/approvals',
      status: '',
      icon: ShieldCheck,
      enabled: isExecutive,},
    {
      title: 'Confidential Governance Vault',
      description: 'Private, signed-URL document storage for Bylaws amendments, Audit reports, and Section Admins.',
      href: '/dashboard/vault',
      status: '',
      icon: Lock,
      enabled: isVaultAuthorized,
    },
    {
      title: 'Committee & Program Photos',
      description: 'Manage Executive Committee headshots, bios, and Program photo slots. Super Admin only.',
      href: '/dashboard/site-media',
      status: '',
      icon: ShieldCheck,
      enabled: profile?.role === 'super_admin',
    },
    {
      title: 'Public Site Content',
      description: 'Edit public copy (Hero, President’s Message, History, Membership). Super Admin only.',
      href: '/dashboard/site-content',
      status: '',
      icon: ShieldCheck,
      enabled: profile?.role === 'super_admin',
    },
  ]

  return (
    <>
      {/* 1. Charcoal Dashboard Header */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#DEBFFF]">
              Member Sanctuary
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Welcome, {fullName}
            </h1>
            {badges.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {badges.map((badge) => (
                  <span
                    key={badge.label}
                    className={`inline-block text-xs font-semibold px-3 py-1 rounded-sm ${badge.style}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="shrink-0">
            <SignOutButton />
          </div>
        </div>
      </section>

      {/* 2. Profile & Financial Status */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profile Card */}
          <div className="bg-[#F9F7FC] border-t-4 border-[#642D92] rounded-sm p-7 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-3">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || 'Member avatar'}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#F9F7FC] border border-[#642D92]/20 flex items-center justify-center text-sm font-bold text-[#3C0258] shrink-0">
                      {(profile?.full_name || user?.email || 'M').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <h2 className="text-xl font-bold text-[#3C0258]">Member Profile</h2>
                </div>
                <Link
                  href="/dashboard/profile"
                  className="px-3 py-1 text-xs font-semibold rounded-sm border border-[#3C0258] text-[#3C0258] hover:bg-[#F9F7FC] transition-colors whitespace-nowrap"
                >
                  Edit Profile
                </Link>
              </div>
            </div>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-gray-200/70 pb-2">
                <dt className="text-[#555555]">Name</dt>
                <dd className="font-semibold text-[#18191A] text-right">{fullName}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-gray-200/70 pb-2">
                <dt className="text-[#555555]">Email</dt>
                <dd className="font-semibold text-[#18191A] text-right break-all">{email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#555555]">Committee</dt>
                <dd className="font-semibold text-[#18191A] text-right">
                  {committeeName || 'Not assigned yet'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Financial Status Card */}
          <div className="bg-[#F9F7FC] border-t-4 border-[#3C0258] rounded-sm p-7 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-[#3C0258]" />
                  <h2 className="text-xl font-bold text-[#3C0258]">Standing</h2>
                </div>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-sm ${
                    isFinancial
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isFinancial ? 'In Good Standing' : 'Renewal Needed'}
                </span>
              </div>
              <p className="text-sm text-[#555555] leading-relaxed">
                {isFinancial
                  ? 'Verified active with National NCNW and the Manhattan Section.'
                  : 'Please complete both National NCNW and local Manhattan Section dues to maintain active standing.'}
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/membership"
                className="inline-block text-sm font-semibold text-[#642D92] hover:text-[#3C0258] hover:underline"
              >
                View Membership &amp; Dues Instructions &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

        {/* My Upcoming RSVPs (under Member Profile & Standing) */}
        <div className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#642D92]">
                Schedule
              </p>
              <h2 className="text-xl font-bold text-[#3C0258]">
                My Upcoming RSVPs
              </h2>
            </div>
            <Link
              href="/dashboard/calendar"
              className="text-xs font-semibold text-[#3C0258] hover:underline whitespace-nowrap"
            >
              View Member Calendar →
            </Link>
          </div>

          {!upcomingRsvpEvents || upcomingRsvpEvents.length === 0 ? (
            <p className="text-sm text-[#555555]">
              You haven&apos;t RSVP&apos;d to any upcoming events yet. Visit the{' '}
              <Link href="/dashboard/calendar" className="text-[#3C0258] font-semibold hover:underline">
                Member Calendar
              </Link>{' '}
              to save your spot.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingRsvpEvents.slice(0, 3).map((ev) => (
                <div
                  key={ev.id}
                  className="bg-[#F9F7FC] border border-[#642D92]/15 rounded-sm p-4 space-y-1"
                >
                  <p className="text-sm font-bold text-[#18191A] leading-snug">
                    {ev.title}
                  </p>
                  <p className="text-xs text-[#642D92] font-medium">
                    {new Date(ev.event_date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                  {ev.location && (
                    <p className="text-xs text-[#555555] truncate">
                      {ev.location}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      {/* 3. CMS & Member Workspace Tiles */}
      <section className="bg-white border-y border-[#3C0258]/15 pt-4 pb-12 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-1">
            
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Announcement Board */}
            <aside className="lg:col-span-4 bg-white rounded-sm p-6 border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#642D92]">
                    Updates
                  </p>
                  <h3 className="text-lg font-bold text-[#18191A]">
                    Announcement Board
                  </h3>
                </div>
                <Link
                  href="/dashboard/announcements"
                  className="text-xs font-semibold text-[#3C0258] hover:underline whitespace-nowrap"
                >
                  {isExec ? 'Manage →' : 'View All →'}
                </Link>
              </div>

              {!latestAnnouncements || latestAnnouncements.length === 0 ? (
                <p className="text-sm text-[#555555] py-4">
                  No announcements yet. Check back soon for section updates and reminders.
                </p>
              ) : (
                <div className="space-y-4">
                  {latestAnnouncements.map((item) => (
                    <div
                      key={item.id}
                      className="space-y-1 pb-4 border-b border-gray-100 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {item.is_pinned && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#290049] text-white">
                              Pinned
                            </span>
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#F9F7FC] text-[#642D92]">
                            {item.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-gray-400">
                          {new Date(item.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#18191A]">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#555555] line-clamp-3 whitespace-pre-line">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <Link
                href="/dashboard/announcements"
                className="block w-full text-center text-xs font-semibold py-2 px-3 bg-[#F9F7FC] text-[#3C0258] rounded-sm hover:bg-[#EFE7FA] transition-colors"
              >
                {isExec ? 'Post or Manage Announcements' : 'Open Full Announcement Board'}
              </Link>

            </aside>

            {/* Right: Member & Committee Tools (with purple box) */}
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[#3C0258]">
                Workspace
              </p>
              <div className="bg-[#C084FC]/45 rounded-sm p-6 space-y-4">
                <h2 className="text-2xl font-bold text-[#18191A]">
                  Member &amp; Committee Tools
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {workspaceModules.filter((mod) => mod.enabled).map((mod) => {
              const Icon = mod.icon
              return (
                <div
                  key={mod.title}
                  className={`bg-white rounded-sm p-6 flex flex-col justify-between space-y-4 ${
                    mod.enabled ? 'border border-transparent' : 'opacity-80'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Icon className="w-6 h-6 text-[#642D92]" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#642D92] bg-[#F9F7FC] px-2.5 py-1 rounded-sm">
                        {mod.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#18191A]">{mod.title}</h3>
                    <p className="text-sm text-[#555555] leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  {mod.href.startsWith('/') ? (
                    <Link
                      href={mod.href}
                      className="text-sm font-semibold text-[#3C0258] hover:underline"
                    >
                      Open &rarr;
                    </Link>
                  ) : (
                    <span className="text-xs font-medium text-[#555555]">
                      {isAdminOrChair ? 'Ready to build next' : 'Chair / Admin access'}
                    </span>
                  )}
                </div>
              )
            })}
              </div>
            </div>
          </div>
        </div>
              </div>
</section>
    </>
  )
}

function DashboardFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 w-full">
      <div className="h-32 bg-gray-100 rounded-sm animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-48 bg-gray-100 rounded-sm animate-pulse" />
        <div className="h-48 bg-gray-100 rounded-sm animate-pulse" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      <Suspense fallback={<DashboardFallback />}>
        <DashboardContent />
      </Suspense>
    </main>
  )
}
