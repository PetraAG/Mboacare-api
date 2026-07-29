import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const links = [
  {
    to: '/',
    label: 'Dashboard',
    end: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
      </svg>
    ),
  },
  {
    to: '/hospitals',
    label: 'Hospitals',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16" />
        <path d="M9 21v-6h6v6M12 7v5M9.5 9.5h5" />
      </svg>
    ),
  },
  {
    to: '/blogs',
    label: 'Blogs',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 4h11a2 2 0 0 1 2 2v14l-4-2-4 2-4-2-4 2V6a2 2 0 0 1 2-2Z" />
        <path d="M9 9h7M9 13h5" />
      </svg>
    ),
  },
  {
    to: '/notifications',
    label: 'Notifications',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 17h12l-1.2-2.1A7 7 0 0 1 16 10V9a4 4 0 1 0-8 0v1a7 7 0 0 1-.8 4.9L6 17Z" />
        <path d="M10 17a2 2 0 0 0 4 0" />
      </svg>
    ),
  },
  {
    to: '/users',
    label: 'Users',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 19a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
]

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/hospitals': 'Hospitals',
  '/blogs': 'Blogs',
  '/notifications': 'Notifications',
  '/users': 'Users',
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const pageTitle = titles[location.pathname] || 'Admin'

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="relative overflow-hidden bg-[linear-gradient(165deg,#0b4f4a_0%,#0f766e_48%,#115e59_100%)] text-white p-5 flex flex-col gap-8">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"
          aria-hidden
        />
        <div className="pointer-events-none absolute bottom-20 -left-8 h-28 w-28 rounded-full bg-teal-300/10" aria-hidden />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[var(--brand)] font-display text-lg font-semibold">
              M
            </span>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-teal-100/90">Mboacare</p>
              <p className="text-sm font-semibold leading-tight">Admin Console</p>
            </div>
          </div>
        </div>

        <nav className="relative flex flex-col gap-1.5">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-white text-[var(--brand-dark)] font-semibold shadow-sm'
                    : 'text-teal-50/90 hover:bg-white/10'
                }`
              }
            >
              <span className="opacity-90">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative mt-auto space-y-3 rounded-2xl border border-white/15 bg-white/5 p-3 backdrop-blur-sm">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-teal-100/80">Signed in</p>
            <p className="truncate text-sm font-medium">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full rounded-xl border border-white/25 bg-white/5 px-3 py-2 text-sm transition hover:bg-white/15"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--line)]/80 bg-white/70 px-6 py-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
                Mboacare
              </p>
              <h1 className="font-display text-2xl font-medium tracking-tight text-[var(--ink)]">
                {pageTitle}
              </h1>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--muted)]">
              <span className="h-2 w-2 rounded-sm bg-emerald-500" />
              Live workspace
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
