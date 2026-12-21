'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/committees', label: 'Committees' },
  { href: '/events', label: 'Events' },
  { href: '/membership', label: 'Membership' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200">
      {/* Slim National Affiliation Bar */}
      <div className="bg-[#3C1361] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs tracking-wide">
          <span>National Council of Negro Women, Inc. &middot; Manhattan Section</span>
          <span className="hidden sm:inline text-[#E5A823] font-medium">
            Chartered November 1953
          </span>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Traditional Wordmark */}
          <Link
            href="/"
            className="flex flex-col leading-tight"
            onClick={() => setMobileOpen(false)}
          >
            <span className="font-serif text-xl sm:text-2xl font-bold text-[#3C1361] tracking-tight">
              NCNW Manhattan
            </span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-gray-600 font-medium">
              Manhattan Section
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href)

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium pb-1 border-b-2 transition ${
                    isActive
                      ? 'text-[#3C1361] border-[#E5A823]'
                      : 'text-gray-700 border-transparent hover:text-[#3C1361] hover:border-[#3C1361]/40'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}

            <Link
              href="/login"
              className="ml-2 px-5 py-2.5 bg-[#3C1361] hover:bg-[#2a0c46] text-white text-sm font-semibold tracking-wide transition"
            >
              Member Login
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-[#3C1361] hover:bg-gray-100 transition cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 px-4 pt-3 pb-6 space-y-1 shadow-md">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href)

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 text-base font-medium border-l-4 transition ${
                  isActive
                    ? 'border-[#E5A823] text-[#3C1361] bg-[#FDFCF7]'
                    : 'border-transparent text-gray-700 hover:text-[#3C1361] hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="mt-4 block w-full text-center px-5 py-3 bg-[#3C1361] hover:bg-[#2a0c46] text-white text-base font-semibold transition"
          >
            Member Login
          </Link>
        </div>
      )}
    </header>
  )
}
