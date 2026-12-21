
import Link from 'next/link'
import { Mail, ShieldCheck, ExternalLink } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#101820] text-gray-200 border-t-4 border-[#E5A823]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Section Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#3C1361] border-2 border-[#E5A823] text-[#E5A823] font-extrabold text-xs flex items-center justify-center shrink-0">
                NCNW
              </div>
              <div>
                <h2 className="text-base font-bold text-white leading-tight">
                  Manhattan Section
                </h2>
                <p className="text-xs font-semibold text-[#E5A823]">
                  Chartered November 1953
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Leading, empowering, and advocating for women of African descent, their
              families, and communities across Harlem and Manhattan.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E5A823]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-gray-300 hover:text-white transition">
                  Home
                </Link>
              </li>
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
                  Public Events Calendar
                </Link>
              </li>
              <li>
                <Link href="/membership" className="text-gray-300 hover:text-white transition">
                  Membership Gateway
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Members & National */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E5A823]">
              Members &amp; National
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-[#FFBE9F] hover:text-white font-semibold transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Member &amp; Committee Portal
                </Link>
              </li>
              <li>
                <a
                  href="https://ncnw.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-gray-300 hover:text-white transition"
                >
                  NCNW National Website
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <Link href="/committees" className="text-gray-300 hover:text-white transition">
                  Good Health WINS Team
                </Link>
              </li>
              <li>
                <Link href="/membership" className="text-gray-300 hover:text-white transition">
                  YACA Youth &amp; Collegiate
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: 501(c)(3) & Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E5A823]">
              501(c)(3) &amp; Contact
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              The National Council of Negro Women, Inc. is a 501(c)(3) nonprofit
              organization. Contributions are tax-deductible as allowed by law.
            </p>
            <a
              href="mailto:manhattanncnw@gmail.com"
              className="inline-flex items-center gap-2 text-sm text-[#FFBE9F] hover:underline font-medium"
            >
              <Mail className="w-4 h-4 shrink-0" />
              manhattanncnw@gmail.com
            </a>
          </div>
        </div>

        {/* Bottom Copyright Bar (static year for Next.js 16 prerender compatibility) */}
        <div className="mt-12 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; 2026 NCNW Manhattan Section. All rights reserved.</p>
          <p>
            Maintained by the{' '}
            <span className="text-gray-200 font-medium">
              Website &amp; Social Media Committee
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}