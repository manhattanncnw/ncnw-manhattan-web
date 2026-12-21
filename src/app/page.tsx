import { Suspense } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

interface PublicEvent {
  id: string
  title: string
  description: string
  event_date: string
  location: string
  is_public_venue: boolean
  registration_link: string | null
  committees: { name: string } | null
}

const corePillars = [
  {
    title: 'Economic Empowerment',
    description:
      'Promoting financial literacy, entrepreneurship, and economic stability for women and families across Manhattan.',
  },
  {
    title: 'Education',
    description:
      'Inspiring lifelong learning, youth mentorship, and academic excellence through our standing committees.',
  },
  {
    title: 'Health Equity',
    description:
      'Advancing wellness, immunization education, and community health access through the Good Health WINS Team.',
  },
  {
    title: 'Social Justice',
    description:
      'Advocating for civic engagement, voting rights, and lasting community progress in the tradition of our founders.',
  },
]

const sectionInitiatives = [
  {
    title: 'Good Health WINS',
    category: 'Program Subcommittee',
    description:
      'Dedicated to health equity, wellness education, and trusted neighborhood outreach across Harlem and Upper Manhattan.',
    href: '/committees',
  },
  {
    title: 'YACA Initiatives',
    category: 'Youth & Collegiate',
    description:
      'Supporting youth, young adults, and collegiate members through leadership development and service.',
    href: '/committees',
  },
  {
    title: 'Community Service',
    category: 'Monthly Outreach',
    description:
      'Hands-on volunteer drives, advocacy efforts, and partnerships addressing local community needs.',
    href: '/committees',
  },
]

async function UpcomingEvents() {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select(
      'id, title, description, event_date, location, is_public_venue, registration_link, committees(name)'
    )
    .eq('status', 'published')
    .order('event_date', { ascending: true })
    .limit(3)

  const upcomingEvents = (events as PublicEvent[] | null) ?? []

  if (upcomingEvents.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-sm p-10 text-center space-y-3">
        <h3 className="text-xl font-bold text-[#18191A]">New Events Coming Soon</h3>
        <p className="text-base text-[#555555] max-w-md mx-auto">
          Our committees are planning upcoming meetings, workshops, and service
          projects. Check back soon or sign in to the Member Portal for updates.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {upcomingEvents.map((event) => {
        const formattedDate = new Date(event.event_date).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })

        return (
          <article
            key={event.id}
            className="bg-white border border-gray-200 rounded-sm p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              {event.committees?.name && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#642D92]">
                  {event.committees.name}
                </p>
              )}
              <h3 className="text-xl font-bold text-[#18191A]">{event.title}</h3>
              <p className="text-sm font-medium text-[#3C0258]">{formattedDate}</p>
              <p className="text-sm text-[#555555] line-clamp-3 leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 text-sm">
              {event.is_public_venue ? (
                <p className="text-[#333333] font-medium">{event.location}</p>
              ) : (
                <Link
                  href="/login"
                  className="text-[#642D92] font-semibold hover:text-[#3C0258] hover:underline"
                >
                  Sign in to view venue address &rarr;
                </Link>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

function EventsFallback() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="bg-white border border-gray-200 rounded-sm p-6 h-52 animate-pulse"
        />
      ))}
    </div>
  )
}

export default function HomePage() {
  return (
    <main className="bg-white text-[#333333]">
      {/* 1. Charcoal Hero Banner */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#DEBFFF]">
              National Council of Negro Women, Inc. &middot; Chartered November 1953
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-white">
              Leading, Empowering, and Advocating in Manhattan
            </h1>
            <p className="text-lg sm:text-xl text-[#B9B9B9] leading-relaxed max-w-2xl">
              Carrying on the legacy of Founder Dr. Mary McLeod Bethune and President
              Emerita Dr. Dorothy Irene Height through community service, health equity,
              and civic leadership.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                href="/membership"
                className="inline-flex items-center justify-center px-7 py-3.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
              >
                Join the Section
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center px-7 py-3.5 border border-white/40 hover:border-[#DEBFFF] text-white hover:text-[#DEBFFF] font-semibold text-base rounded-sm transition"
              >
                Our 1953 Legacy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Presidential Welcome */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-b border-gray-200 pb-16">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#642D92]">
              Welcome Message
            </p>
            <h2 className="text-3xl font-bold text-[#3C0258] leading-snug">
              Strength in Unity, Purpose in Service
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-lg text-[#555555] leading-relaxed">
              Welcome to the Manhattan Section of the National Council of Negro Women,
              Inc. Since November 1953, our members have worked together to uplift
              women of African descent, their families, and neighborhoods across New York
              City.
            </p>
            <p className="text-base text-[#555555] leading-relaxed">
              Whether you are a longtime life member, a new member looking to join a
              committee, or a community partner, we invite you to connect with our nine
              standing committees and ongoing initiatives.
            </p>
            <p className="text-sm font-semibold text-[#3C0258] pt-1">
              &mdash; Diandra Grinage, President, NCNW Manhattan Section
            </p>
          </div>
        </div>
      </section>

      {/* 3. Core Four */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#642D92]">
            National Mandate
          </p>
          <h2 className="text-3xl font-bold text-[#18191A] mt-1">
            Core Four Priorities
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {corePillars.map((pillar) => (
            <div
              key={pillar.title}
              className="border-t-2 border-[#642D92] pt-5 space-y-2.5"
            >
              <h3 className="text-xl font-bold text-[#3C0258]">{pillar.title}</h3>
              <p className="text-sm text-[#555555] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Signature Initiatives */}
      <section className="bg-[#F9F7FC] border-y border-gray-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#642D92]">
                Our Work
              </p>
              <h2 className="text-3xl font-bold text-[#18191A] mt-1">
                Section Initiatives
              </h2>
            </div>
            <Link
              href="/committees"
              className="text-sm font-semibold text-[#642D92] hover:text-[#3C0258] hover:underline"
            >
              View All Committees &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sectionInitiatives.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="bg-white border border-gray-200 hover:border-[#642D92] p-7 rounded-sm transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#642D92]">
                    {item.category}
                  </p>
                  <h3 className="text-xl font-bold text-[#18191A]">{item.title}</h3>
                  <p className="text-sm text-[#555555] leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#3C0258]">
                  Learn more &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Live Upcoming Events (wrapped in Suspense for Next.js 16) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#642D92]">
              Calendar
            </p>
            <h2 className="text-3xl font-bold text-[#18191A] mt-1">
              Upcoming Events
            </h2>
          </div>
          <Link
            href="/events"
            className="text-sm font-semibold text-[#642D92] hover:text-[#3C0258] hover:underline"
          >
            Full Events Calendar &rarr;
          </Link>
        </div>

        <Suspense fallback={<EventsFallback />}>
          <UpcomingEvents />
        </Suspense>
      </section>

      {/* 6. Soft Purple Membership Callout */}
      <section className="bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">Ready to Get Involved?</h2>
            <p className="text-[#DEBFFF] text-base">
              Join the NCNW Manhattan Section and make a lasting impact in our community.
            </p>
          </div>
          <Link
            href="/membership"
            className="shrink-0 px-7 py-3.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
          >
            Become a Member
          </Link>
        </div>
      </section>
    </main>
  )
}
