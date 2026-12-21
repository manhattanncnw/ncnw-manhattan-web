import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-[#3C1361] text-white border-t border-[#E5A823]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Column 1: Identity & Mission */}
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-white">
              NCNW Manhattan Section
            </h2>
            <p className="text-xs uppercase tracking-[0.16em] text-[#E5A823]">
              Chartered November 1953
            </p>
            <p className="text-sm text-purple-100/90 leading-relaxed max-w-sm">
              National Council of Negro Women, Inc. is an organization of organizations
              leading, advocating for, and empowering women of African descent, their
              families, and communities.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A823]">
              Section Links
            </h3>
            <ul className="space-y-2 text-sm text-purple-100">
              <li>
                <Link href="/about" className="hover:text-white hover:underline transition">
                  About Us &amp; Our History
                </Link>
              </li>
              <li>
                <Link href="/committees" className="hover:text-white hover:underline transition">
                  Committees &amp; Initiatives
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white hover:underline transition">
                  Events Calendar
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-white hover:underline transition">
                  Join the Manhattan Section
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white hover:underline transition">
                  Member Login
                </Link>
              </li>
              <li>
                <a
                  href="https://ncnw.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline transition"
                >
                  NCNW National Website
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & 501(c)(3) */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A823]">
              Contact Us
            </h3>
            <p className="text-sm text-purple-100/90 leading-relaxed">
              Manhattan Section &middot; New York, NY
            </p>
            <p className="text-sm">
              <a
                href="mailto:manhattanncnw@gmail.com"
                className="text-[#E5A823] hover:underline"
              >
                manhattanncnw@gmail.com
              </a>
            </p>
            <p className="text-xs text-purple-200/80 leading-relaxed pt-2">
              NCNW is a 501(c)(3) nonprofit organization. Contributions are tax-deductible
              to the extent permitted by law.
            </p>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-purple-200/80">
          <p>&copy; 2026 National Council of Negro Women, Inc. &mdash; Manhattan Section.</p>
          <p>All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  )
}
