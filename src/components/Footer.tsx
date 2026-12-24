import Link from 'next/link'

const DONATE_URL =
  'https://www.paypal.com/donate/?cmd=_s-xclick&hosted_button_id=3Z78QH53THSLG&ssrt=1798129639128'

export default function Footer() {
  return (
    <footer className="bg-[#1C1C1C] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Column 1: Identity & Mission */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-white tracking-tight">
              NCNW Manhattan Section
            </h2>
            <p className="text-xs uppercase tracking-wider text-[#DEBFFF]">
              Chartered November 1953
            </p>
            <p className="text-sm text-[#B9B9B9] leading-relaxed max-w-sm">
              National Council of Negro Women, Inc. is an organization of organizations
              leading, advocating for, and empowering women of African descent, their
              families, and communities.
            </p>
          </div>

          {/* Column 2: Main Menu */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Main Menu</h3>
            <ul className="space-y-2 text-sm text-[#B9B9B9]">
              <li>
                <Link href="/about" className="hover:text-[#DEBFFF] transition">
                  About Us &amp; Our History
                </Link>
              </li>
              <li>
                <Link href="/programs" className="hover:text-[#DEBFFF] transition">
                  Programs
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-[#DEBFFF] transition">
                  Events Calendar
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-[#DEBFFF] transition">
                  Join the Manhattan Section
                </Link>
              </li>
              <li>
                <a
                  href={DONATE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#DEBFFF] hover:underline font-semibold transition"
                >
                  Donate to the Section
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#DEBFFF] transition">
                  Member Login
                </Link>
              </li>
              <li>
                <a
                  href="https://ncnw.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#DEBFFF] transition"
                >
                  NCNW National Website
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & 501(c)(3) */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Contact</h3>
            <p className="text-sm text-[#B9B9B9]">
              Manhattan Section &middot; New York, NY
            </p>
            <p className="text-sm">
              <a
                href="mailto:manhattanncnw@gmail.com"
                className="text-[#DEBFFF] hover:text-white transition"
              >
                manhattanncnw@gmail.com
              </a>
            </p>
            <p className="text-xs text-[#B9B9B9] leading-relaxed pt-2">
              NCNW is a 501(c)(3) nonprofit organization. Contributions are tax-deductible
              to the extent permitted by law.
            </p>
          </div>
        </div>

        {/* Bottom Copyright Line (static year for Next.js 16 prerender) */}
        <div className="mt-12 pt-6 border-t border-[#5F5F5F]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B9B9B9]">
          <p>&copy; 2026 National Council of Negro Women, Inc. &mdash; Manhattan Section.</p>
          <p>All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  )
}
