import { Suspense } from 'react'
import PreviewClickBridge from '@/components/PreviewClickBridge'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'NCNW Manhattan Section',
  description:
    'Official website of the National Council of Negro Women, Inc. — Manhattan Section. Empowering women of African descent, their families, and communities.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col bg-white text-[#333333]`}
      >
        <Suspense fallback={<div className="h-20 bg-white border-b border-gray-100" />}><Navbar /></Suspense>
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
              <Suspense fallback={null}>
          <PreviewClickBridge />
        </Suspense>
      </body>
    </html>
  )
}