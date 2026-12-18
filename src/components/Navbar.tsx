'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, ShieldCheck } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About & 1953 Legacy' },
  { href: '/committees', label: 'Committees' },
  { href: '/events', label: 'Events' },
  { href: '/membership', label: 'Membership' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 bg-[#3C1361] text-white border-b-4 border-[#E5A823] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex flex-col leading-tight group"
            onClick={() => setMobileOpen(false)}
          >
            <span className="text-lg sm:text-xl font-bold tracking-tight text-white group-hover:text-[#FFBE9F] transition">
              NCNW Manhattan Section
            </span>
            <span className="text-xs font-medium text-[#E5A823] tracking-wide uppercase">
              Chartered November 1953
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm lg:text-base font-medium text-purple-100 hover:text-[#E5A823] transition"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E5A823] hover:bg-[#d4971a] text-[#101820] font-bold text-sm transition shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              Member Login
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg text-white hover:bg-[#240A3B] transition cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#240A3B] border-t border-[#E5A823]/30 px-4 pt-3 pb-5 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-medium text-purple-100 hover:bg-[#3C1361] hover:text-[#E5A823] transition"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[#E5A823] text-[#101820] font-bold text-base"
          >
            <ShieldCheck className="w-5 h-5" />
            Member Login
          </Link>
        </div>
      )}
    </header>
  )
}