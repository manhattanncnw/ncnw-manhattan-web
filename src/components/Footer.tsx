import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-[#101820] text-gray-200 border-t-4 border-[#E5A823]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Organization Identity */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-white">
              National Council of Negro Women, Inc.
            </h2>
            <p className="text-sm font-semibold text-[#E5A823]">
              Manhattan Section • Chartered November 1953
            </p>
            <p className="text-sm text-gray-400 leading-relaxed">
              Leading, empowering, and advocating for women of African descent, their families, and communities across Manhattan.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#E5A823]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white transition">
                  About &amp; 1953 Legacy
                </Link>
              </li>
              <li>
                <Link href="/committees" className="text-gray-300 hover:text-white transition">
                  Standing Committees
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-gray-300 hover:text-white transition">
                  Events Calendar
                </Link>
              </li>
              <li>
                <Link href="/membership" className="text-gray-300 hover:text-white transition">
                  Join the Section
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-[#FFBE9F] hover:text-white font-semibold transition">
                  Member &amp; Committee Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* 501(c)(3) & Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#E5A823]">
              Nonprofit &amp; Contact
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              NCNW is a 501(c)(3) nonprofit organization. Contributions are tax-deductible to the extent permitted by law.
            </p>
            <p className="text-sm text-gray-400">
              Email:{' '}
              <a
                href="mailto:manhattanncnw@gmail.com"
                className="text-[#FFBE9F] hover:underline"
              >
                manhattanncnw@gmail.com
              </a>
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} NCNW Manhattan Section. All rights reserved.</p>
          <p>Digital Infrastructure maintained by the Website &amp; Social Media Committee.</p>
        </div>
      </div>
    </footer>
  )
}