'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/programs', label: 'Programs' },
  { href: '/events', label: 'Events' },
  { href: '/membership', label: 'Membership' },
]

const DONATE_URL =
  'https://www.paypal.com/donate/?cmd=_s-xclick&hosted_button_id=3Z78QH53THSLG&ssrt=1798129639128'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex flex-col leading-tight"
            onClick={() => setMobileOpen(false)}
          >
            <span className="text-xl sm:text-2xl font-bold text-[#3C0258] tracking-tight">
              NCNW Manhattan Section
            </span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#642D92] font-medium">
              Chartered November 1953
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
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
                      ? 'text-[#3C0258] border-[#642D92]'
                      : 'text-[#333333] border-transparent hover:text-[#642D92] hover:border-[#DEBFFF]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}

            <a
              href={DONATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-semibold text-[#3C0258] border border-[#3C0258]/40 hover:bg-[#F9F7FC] rounded-sm transition"
            >
              Donate
            </a>

            <Link
              href="/login"
              className="px-5 py-2.5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-sm font-semibold rounded-sm transition"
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
            className="md:hidden p-2 text-[#3C0258] hover:bg-[#F9F7FC] rounded-sm transition cursor-pointer"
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
                    ? 'border-[#642D92] text-[#3C0258] bg-[#DEBFFF]/20'
                    : 'border-transparent text-[#333333] hover:text-[#642D92] hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            )
          })}

          <a
            href={DONATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="mt-3 block w-full text-center px-5 py-3 border border-[#3C0258]/40 text-[#3C0258] hover:bg-[#F9F7FC] text-base font-semibold rounded-sm transition"
          >
            Donate
          </a>

          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block w-full text-center px-5 py-3 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] text-base font-semibold rounded-sm transition"
          >
            Member Login
          </Link>
        </div>
      )}
    </header>
  )
}
