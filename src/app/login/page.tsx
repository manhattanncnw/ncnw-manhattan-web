'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Mail, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMessage('')

    try {
      const supabase = createClient()
      const redirectTo = `${window.location.origin}/auth/callback`

      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: redirectTo,
        },
      })

      if (error) {
        setErrorMessage(error.message)
        setStatus('error')
        return
      }

      setStatus('sent')
    } catch {
      setErrorMessage('Something went wrong sending your sign-in link. Please try again.')
      setStatus('error')
    }
  }

  return (
    <main className="min-h-[calc(100vh-140px)] bg-white text-[#333333] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#642D92] hover:text-[#3C0258] mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Public Website
        </Link>

        <div className="border border-gray-200 rounded-md overflow-hidden shadow-sm bg-white">
          {/* Charcoal Header (matches ncnw.org #1C1C1C) */}
          <div className="bg-[#3C0258] px-8 py-9 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Committee &amp; Member Portal
            </h1>
            <p className="text-sm text-[#DEBFFF] mt-2 font-medium">
              NCNW Manhattan Section &middot; Passwordless Sign-In
            </p>
          </div>

          <div className="p-8 sm:p-10">
            {status === 'sent' ? (
              <div className="text-center space-y-4 py-4">
                <CheckCircle2 className="w-12 h-12 text-[#642D92] mx-auto" />
                <h2 className="text-xl font-bold text-[#18191A]">Check Your Email</h2>
                <p className="text-base text-[#555555] leading-relaxed">
                  We sent a one-click sign-in link to{' '}
                  <span className="font-semibold text-[#18191A]">{email}</span>. Click
                  the link in that email to access your account.
                </p>
                <p className="text-xs text-[#555555] pt-2">
                  Didn&apos;t receive it? Check your spam folder or try again below.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle')
                    setEmail('')
                  }}
                  className="mt-4 w-full py-3.5 px-5 bg-[#DEBFFF] hover:bg-[#cfa4fa] text-[#3C0258] font-semibold text-base rounded-sm transition cursor-pointer"
                >
                  Send Another Link
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-base font-semibold text-[#18191A]"
                  >
                    Your Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-11 pr-4 py-3.5 text-lg text-[#18191A] bg-white border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#642D92] focus:border-[#642D92] transition"
                    />
                  </div>
                  <p className="text-sm text-[#555555] leading-relaxed pt-1">
                    No password is required. Enter the email registered with the Manhattan
                    Section and we will send you a secure, one-click sign-in link.
                  </p>
                </div>

                {status === 'error' && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-sm text-sm text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Soft Lavender Primary Button */}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full py-3.5 px-5 bg-[#DEBFFF] hover:bg-[#cfa4fa] disabled:opacity-60 text-[#3C0258] font-semibold text-base rounded-sm transition inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Sending Link...
                    </>
                  ) : (
                    'Email Me a Sign-In Link'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-[#555555] mt-6 leading-relaxed">
          National Council of Negro Women, Inc. &middot; Manhattan Section
          <br />
          Financial Member &amp; Committee Access
        </p>
      </div>
    </main>
  )
}
