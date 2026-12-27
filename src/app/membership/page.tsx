import { getSiteContentMap } from '@/lib/site-content'
export const instant = false
import Link from 'next/link'

const membershipTiers = [
  {
    name: 'Annual Member',
    nationalDues: '$75 new / $85 renewing (w/ late fee)',
    sectionDues: 'Paid via PayPal',
    description:
      'Full membership for individuals renewing annually at both the national and local Manhattan Section levels.',
  },
  {
    name: 'Youth / Collegiate',
    nationalDues: '$10 Youth / $25 Collegiate',
    sectionDues: 'Paid via PayPal',
    description:
      'Reduced-rate membership supporting middle/high school youth and college students involved in YACA initiatives.',
  },
  {
    name: 'Life / Legacy Life Member',
    nationalDues: '$1,000 Life / $1,500 Legacy (+ $25/yr per capita)',
    sectionDues: 'Paid via PayPal',
    description:
      'For Life and Legacy Life members of National NCNW who affiliate with and pay local dues to the Manhattan Section.',
  },
]

const memberBenefits = [
  'Participate in standing committees and community-driven programs across Manhattan.',
  'Connect with a supportive network of women, youth, and allies dedicated to advocacy and service.',
  'Access the Member Portal for private committee details, meeting updates, and documents.',
  'Vote on section business and initiatives as a financial member in good standing.',
]

export default async function MembershipPage({
  searchParams,
}: {
  searchParams?: Promise<{ preview?: string }>
}) {
  const sp = searchParams ? await searchParams : {}
  const siteContent = await getSiteContentMap({ preview: sp?.preview === '1' })
  return (
    <main className="flex-1 flex flex-col bg-white text-[#333333]">
      {/* 1. Charcoal Header Banner */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Membership
            </h1>
            {siteContent.membership_intro && (
              <p
                data-cms-key="membership_intro"
                data-cms-label="Membership Intro"
                className="text-lg text-[#B9B9B9] max-w-2xl mt-3"
              >
                {siteContent.membership_intro}
              </p>
            )}
            <p className="text-lg text-[#B9B9B9]">
              Become a member of the National Council of Negro Women, Inc. and the
              Manhattan Section in two simple steps.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Two-Step Joining Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#642D92]">
            How to Join or Renew
          </p>
          <h2 className="text-3xl font-bold text-[#18191A]">
            Two Steps to Complete Membership
          </h2>
          <p className="text-base text-[#555555]">
            Active membership in the Manhattan Section requires being a financial member
            of both National NCNW and our local section.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Step 1: National */}
          <div className="bg-[#F9F7FC] border-t-4 border-[#642D92] rounded-sm p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#642D92] bg-white border border-[#642D92]/25 px-3 py-1 rounded-sm">
                Step 1 &bull; National Organization
              </span>
              <h3 className="text-2xl font-bold text-[#3C0258]">
                Join or Renew with National NCNW
              </h3>
              <p className="text-base text-[#555555] leading-relaxed">
                Visit the official National NCNW membership page to enroll as a new
                member or renew your existing national membership. Be sure to select the{' '}
                <strong>Manhattan Section</strong> as your local affiliate when prompted.
              </p>
              <ul className="space-y-2 text-sm text-[#333333] list-disc list-inside">
                <li>Pay your national dues directly through the NCNW portal.</li>
                <li>Save your confirmation email and payment receipt confirmation.</li>
              </ul>
            </div>

            <div>
              <a
                href="https://ncnw.org/membership/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
              >
                Go to National NCNW (ncnw.org/membership) &rarr;
              </a>
            </div>
          </div>

          {/* Step 2: Manhattan Section */}
          <div className="bg-[#F9F7FC] border-t-4 border-[#3C0258] rounded-sm p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#3C0258] bg-white border border-[#3C0258]/25 px-3 py-1 rounded-sm">
                Step 2 &bull; Local Section
              </span>
              <h3 className="text-2xl font-bold text-[#3C0258]">
                Pay Manhattan Section Dues
              </h3>
              <p className="text-base text-[#555555] leading-relaxed">
                After completing Step 1, submit your local Manhattan Section dues via
                PayPal so our Membership Committee can add you to the section roster.
              </p>
              <ul className="space-y-2 text-sm text-[#333333] list-disc list-inside">
                <li>Include your full name, email, phone number, and your national payment confirmation.</li>
                <li>Pay securely online using our Manhattan Section PayPal link below.</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="https://www.paypal.com/instantcommerce/checkout/2KPTXZW6F7LT4"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 bg-[#3C0258] hover:bg-[#642D92] text-white font-semibold text-base rounded-sm transition"
              >
                Pay Section Dues via PayPal &rarr;
              </a>
              <a
                href="mailto:manhattanncnw@gmail.com?subject=Manhattan%20Section%20Membership%20Dues"
                className="inline-flex items-center justify-center px-5 py-3 border-2 border-[#3C0258] hover:bg-[#3C0258] hover:text-white text-[#3C0258] font-semibold text-base rounded-sm transition"
              >
                Email Committee
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Membership Categories & Dues Overview */}
      <section className="bg-[#BF97F0] border-y border-[#3C0258]/15 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#3C0258]">
              Categories &amp; Dues
            </p>
            <h2 className="text-3xl font-bold text-[#18191A]">
              Membership Tiers
            </h2>
            <p className="text-base text-[#3C0258]">
              National dues are paid on ncnw.org/membership/, and local Manhattan Section
              dues are paid via PayPal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {membershipTiers.map((tier) => (
              <div
                key={tier.name}
                className="bg-white rounded-sm p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-[#18191A]">{tier.name}</h3>
                  <p className="text-sm text-[#555555] leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#555555]">National Dues</span>
                    <span className="font-semibold text-[#3C0258] text-right">
                      {tier.nationalDues}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#555555]">Section Dues</span>
                    <span className="font-semibold text-[#642D92] text-right">
                      {tier.sectionDues}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Life / Legacy Life & National Levels Note */}
          <div className="bg-white/90 border border-[#3C0258]/20 rounded-sm p-6 text-center text-base text-[#333333]">
            For more information about our various national membership levels, please
            visit our{' '}
            <a
              href="https://ncnw.org/membership/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#3C0258] underline hover:text-[#642D92]"
            >
              national website
            </a>
            . If you are interested in becoming a Life or Legacy Life member, please
            email us at{' '}
            <a
              href="mailto:2ndvpmmanhattanncnw@gmail.com"
              className="font-semibold text-[#3C0258] underline hover:text-[#642D92]"
            >
              2ndvpmmanhattanncnw@gmail.com
            </a>
            .
          </div>
        </div>
      </section>

      {/* 4. Member Benefits & Programs Link */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-5">
            <h2 className="text-3xl font-bold text-[#18191A]">Why Join?</h2>
            <ul className="space-y-3">
              {memberBenefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 text-base text-[#333333]"
                >
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#642D92]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href="/programs"
                className="text-sm font-semibold text-[#642D92] hover:text-[#3C0258] hover:underline"
              >
                Explore Our Public Programs &rarr;
              </Link>
            </div>
          </div>

          {/* Quick Questions Box */}
          <div className="bg-[#F9F7FC] border border-[#642D92]/20 rounded-sm p-8 space-y-5">
            <h2 className="text-2xl font-bold text-[#3C0258]">Common Questions</h2>
            <div className="space-y-4 text-sm text-[#555555] leading-relaxed">
              <div>
                <p className="font-semibold text-[#18191A]">
                  Do I need to be a National member first?
                </p>
                <p>
                  Yes. Please complete Step 1 on ncnw.org/membership/ before submitting
                  your local Manhattan Section dues so we can verify your national membership status.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#18191A]">
                  Already a member of another section?
                </p>
                <p>
                  Email us at{' '}
                  <a
                    href="mailto:manhattanncnw@gmail.com"
                    className="text-[#642D92] font-semibold hover:underline"
                  >
                    manhattanncnw@gmail.com
                  </a>{' '}
                  for help transferring or affiliating with the Manhattan Section.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#18191A]">
                  Need help with payment or renewal?
                </p>
                <p>
                  Reach out to our Membership Committee anytime and a member will gladly
                  assist you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Returning Members Callout */}
      <section className="mt-auto bg-[#3C0258] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold">Already a Member?</h2>
            <p className="text-[#DEBFFF] text-base">
              Sign in to the Member Portal for committee updates and section resources.
            </p>
          </div>
          <Link
            href="/login"
            className="shrink-0 px-7 py-3.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition"
          >
            Member Login
          </Link>
        </div>
      </section>
    </main>
  )
}
