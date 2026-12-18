'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Mail, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

function LoginForm() {
  const searchParams = useSearchParams()
  const callbackError = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>(
    callbackError ? 'error' : 'idle'
  )
  const [message, setMessage] = useState(
    callbackError
      ? 'Your sign-in link expired or was already used. Please request a fresh link below.'
      : ''
  )

  const supabase = createClient()

  async function handleSendMagicLink(e: React.FormEvent) {
    e.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) return

    setStatus('loading')
    setMessage('')

    const redirectTo = `${window.location.origin}/auth/callback`
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        emailRedirectTo: redirectTo,
      },
    })

    if (error) {
      setStatus('error')
      setMessage(error.message || 'Unable to send sign-in link. Please double-check your email and try again.')
    } else {
      setStatus('sent')
      setMessage(`We sent a one-click sign-in link to ${cleanEmail}.`)
    }
  }

  return (
    <div className="bg-white border-2 border-[#3C1361]/20 rounded-2xl shadow-lg overflow-hidden">
      {/* Header Banner in Primary NCNW Purple (#3C1361) & Gold (#E5A823) */}
      <div className="bg-[#3C1361] px-6 py-8 text-center border-b-4 border-[#E5A823]">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#E5A823]/20 text-[#E5A823] mb-3">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Committee & Member Portal
        </h1>
        <p className="text-purple-100 text-base mt-1.5">
          NCNW Manhattan Section • Passwordless Sign-In
        </p>
      </div>

      <div className="p-6 sm:p-8">
        {status === 'sent' ? (
          <div className="text-center space-y-5 py-3">
            <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
            <h2 className="text-2xl font-bold text-[#101820]">Check Your Email</h2>
            <p className="text-lg text-gray-800 leading-relaxed">{message}</p>
            <div className="bg-[#FDFCF7] border border-[#E5A823]/50 rounded-xl p-4 text-left text-base text-gray-700 space-y-1.5">
              <p className="font-semibold text-[#3C1361]">How to finish signing in:</p>
              <p>1. Open your email inbox (check Spam/Promotions if needed).</p>
              <p>2. Click the <strong>Confirm your mail</strong> button inside the message.</p>
              <p>3. You will be signed in automatically—no password needed.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatus('idle')
                setMessage('')
              }}
              className="mt-2 inline-block text-base font-semibold text-[#3C1361] underline hover:text-[#240A3B] cursor-pointer"
            >
              Send to a different email address
            </button>
          </div>
        ) : (
          <form onSubmit={handleSendMagicLink} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-lg font-bold text-[#101820] mb-2"
              >
                Your Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-12 pr-4 py-4 text-lg text-[#101820] border-2 border-gray-300 rounded-xl focus:outline-none focus:border-[#3C1361] focus:ring-2 focus:ring-[#3C1361]/20"
                />
              </div>
              <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">
                No password is required. Enter the email registered with the Manhattan Section and we will send you a secure, one-click sign-in link.
              </p>
            </div>

            {status === 'error' && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-base"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full py-4 px-6 rounded-xl bg-[#3C1361] hover:bg-[#240A3B] disabled:opacity-60 text-white font-bold text-lg shadow-md border-b-2 border-[#E5A823] transition cursor-pointer"
            >
              {status === 'loading' ? 'Sending Your Link...' : 'Email Me a Sign-In Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#FDFCF7] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-base font-semibold text-[#3C1361] hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Public Website
        </Link>

        <Suspense
          fallback={
            <div className="bg-white rounded-2xl p-8 text-center text-[#3C1361] font-semibold">
              Loading sign-in portal...
            </div>
          }
        >
          <LoginForm />
        </Suspense>

        <p className="text-center text-xs text-gray-500 mt-6">
          National Council of Negro Women, Inc. — Manhattan Section • Financial Member &amp; Committee Access
        </p>
      </div>
    </main>
  )
}
