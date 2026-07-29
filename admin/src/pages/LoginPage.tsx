import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { login, isAuthenticated, isAdmin } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated && isAdmin) return <Navigate to="/" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } }; message?: string })?.response?.data
          ?.detail ||
        (err as { message?: string })?.message ||
        'Login failed'
      setError(typeof msg === 'string' ? msg : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-[linear-gradient(155deg,#0b4f4a_0%,#0f766e_50%,#134e4a_100%)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-200/15"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-10 -left-10 h-52 w-52 rounded-full bg-white/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute right-16 bottom-28 h-24 w-24 rounded-full border border-white/20"
          aria-hidden
        />

        <div className="relative">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 px-3 py-2 backdrop-blur-sm">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white font-display text-xl font-semibold text-[var(--brand)]">
              M
            </span>
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-teal-100/90">Mboacare</p>
              <p className="text-sm font-semibold">Admin Console</p>
            </div>
          </div>
        </div>

        <div className="relative max-w-md space-y-4">
          <p className="text-sm font-medium text-teal-100/90">Healthcare operations</p>
          <h1 className="font-display text-4xl font-medium leading-tight tracking-tight xl:text-5xl">
            Manage care facilities with clarity
          </h1>
          <p className="text-sm leading-relaxed text-teal-50/85">
            Approve hospitals, publish blogs, and send announcements from a single secure workspace.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-4">
            {['Hospitals', 'Content', 'Alerts'].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/15 bg-white/10 px-3 py-4 text-center backdrop-blur-sm"
              >
                <p className="text-xs text-teal-100/80">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-teal-100/70">Secure admin access · JWT authenticated</p>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_320px_at_80%_0%,rgba(15,118,110,0.12),transparent_60%)]"
          aria-hidden
        />

        <div className="relative w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-3 py-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-800 font-display text-lg font-semibold text-white">
                M
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Mboacare</p>
                <p className="text-sm font-semibold text-[var(--ink)]">Admin</p>
              </div>
            </div>
          </div>

          <form
            onSubmit={onSubmit}
            className="space-y-5 rounded-3xl border border-[var(--line)] bg-white/95 p-7 shadow-[0_20px_50px_-28px_rgba(15,31,28,0.35)] sm:p-8"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-teal-800">Sign in</p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-[var(--ink)]">
                Welcome back
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Use your admin email and password to continue.
              </p>
            </div>

            {error ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-[var(--ink)]">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@mboacare.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[#f8fbfa] px-3.5 py-2.5 outline-none transition focus:border-teal-600 focus:bg-white"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-[var(--ink)]">Password</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[#f8fbfa] px-3.5 py-2.5 pr-16 outline-none transition focus:border-teal-600 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-teal-800 hover:bg-teal-50"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[linear-gradient(135deg,#0f766e,#0b4f4a)] py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign in to console'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--muted)]">
            Access is limited to verified admin accounts.
          </p>
        </div>
      </section>
    </div>
  )
}
