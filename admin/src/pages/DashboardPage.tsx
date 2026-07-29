import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type StatCard = {
  label: string
  value: number
  hint: string
  to: string
  tone: 'brand' | 'warn' | 'neutral'
  icon: ReactNode
}

function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M2.5 19a6.5 6.5 0 0 1 13 0" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M15.5 19a4.8 4.8 0 0 1 6 0" />
    </svg>
  )
}

function IconHospital() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16" />
      <path d="M9 21v-6h6v6M12 7v5M9.5 9.5h5" />
    </svg>
  )
}

function IconBlog() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 4h11a2 2 0 0 1 2 2v14l-4-2-4 2-4-2-4 2V6a2 2 0 0 1 2-2Z" />
      <path d="M9 9h7M9 13h5" />
    </svg>
  )
}

function IconBell() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 17h12l-1.2-2.1A7 7 0 0 1 16 10V9a4 4 0 1 0-8 0v1a7 7 0 0 1-.8 4.9L6 17Z" />
      <path d="M10 17a2 2 0 0 0 4 0" />
    </svg>
  )
}

function toneClasses(tone: StatCard['tone']) {
  if (tone === 'warn') {
    return {
      wrap: 'border-amber-200/80 bg-[linear-gradient(160deg,#fffdf9,#fff7ed)]',
      icon: 'bg-amber-100 text-amber-800',
      value: 'text-amber-900',
    }
  }
  if (tone === 'brand') {
    return {
      wrap: 'border-teal-200/70 bg-[linear-gradient(160deg,#ffffff,#f0fdfa)]',
      icon: 'bg-teal-100 text-teal-800',
      value: 'text-teal-900',
    }
  }
  return {
    wrap: 'border-[var(--line)] bg-white',
    icon: 'bg-slate-100 text-slate-700',
    value: 'text-[var(--ink)]',
  }
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, error } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => (await adminApi.stats()).data,
  })

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-36 rounded-3xl bg-white/70 border border-[var(--line)]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/70 border border-[var(--line)]" />
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return <p className="text-red-600">Failed to load stats</p>
  }

  const pendingTotal = data.pending_hospitals + data.pending_blogs
  const firstName = user?.display_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Admin'

  const cards: StatCard[] = [
    {
      label: 'Users',
      value: data.users,
      hint: 'Registered accounts',
      to: '/users',
      tone: 'brand',
      icon: <IconUsers />,
    },
    {
      label: 'Hospitals',
      value: data.hospitals,
      hint: 'All facility records',
      to: '/hospitals',
      tone: 'brand',
      icon: <IconHospital />,
    },
    {
      label: 'Pending hospitals',
      value: data.pending_hospitals,
      hint: 'Awaiting review',
      to: '/hospitals',
      tone: data.pending_hospitals > 0 ? 'warn' : 'neutral',
      icon: <IconHospital />,
    },
    {
      label: 'Blogs',
      value: data.blogs,
      hint: 'Published & drafts',
      to: '/blogs',
      tone: 'brand',
      icon: <IconBlog />,
    },
    {
      label: 'Pending blogs',
      value: data.pending_blogs,
      hint: 'Needs moderation',
      to: '/blogs',
      tone: data.pending_blogs > 0 ? 'warn' : 'neutral',
      icon: <IconBlog />,
    },
    {
      label: 'Notifications',
      value: data.notifications,
      hint: 'Announcements sent',
      to: '/notifications',
      tone: 'neutral',
      icon: <IconBell />,
    },
  ]

  const shortcuts = [
    { label: 'Add hospital', to: '/hospitals', desc: 'Register a new facility' },
    { label: 'Add blog', to: '/blogs', desc: 'Publish health content' },
    { label: 'Send notice', to: '/notifications', desc: 'Create an announcement' },
  ]

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-teal-800/10 bg-[linear-gradient(135deg,#0b4f4a_0%,#0f766e_55%,#134e4a_100%)] px-6 py-7 text-white shadow-sm sm:px-8">
        <div
          className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 rounded-full bg-teal-200/20"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-white/10"
          aria-hidden
        />
        <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="text-sm text-teal-100/90">Welcome back</p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-tight sm:text-4xl">
              {firstName}, here&apos;s your care network
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-50/90">
              Track facilities, content, and announcements from one place. Pending items are
              highlighted so reviews stay fast.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:max-w-sm sm:justify-self-end">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-wider text-teal-100/80">Attention</p>
              <p className="mt-1 font-display text-3xl font-medium">{pendingTotal}</p>
              <p className="text-xs text-teal-50/80">items pending</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-wider text-teal-100/80">Coverage</p>
              <p className="mt-1 font-display text-3xl font-medium">{data.hospitals}</p>
              <p className="text-xs text-teal-50/80">hospitals listed</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-medium">Platform snapshot</h3>
            <p className="text-sm text-[var(--muted)]">Live counts across core modules</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const tone = toneClasses(card.tone)
            return (
              <Link
                key={card.label}
                to={card.to}
                className={`group rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:border-teal-300/70 ${tone.wrap}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--muted)]">{card.label}</p>
                    <p className={`mt-2 font-display text-4xl font-medium tracking-tight ${tone.value}`}>
                      {card.value}
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">{card.hint}</p>
                  </div>
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone.icon}`}>
                    {card.icon}
                  </span>
                </div>
                <p className="mt-4 text-xs font-medium text-teal-800 opacity-0 transition group-hover:opacity-100">
                  Open module →
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-3xl border border-[var(--line)] bg-white/90 p-6">
          <h3 className="font-display text-xl font-medium">Quick actions</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">Jump into the most common admin tasks</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {shortcuts.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-2xl border border-[var(--line)] bg-[linear-gradient(180deg,#fff,#f7faf9)] p-4 transition hover:border-teal-300"
              >
                <p className="font-medium text-[var(--ink)]">{item.label}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        <div
          className={`rounded-3xl border p-6 ${
            pendingTotal > 0
              ? 'border-amber-200 bg-[linear-gradient(160deg,#fffdf8,#fff7ed)]'
              : 'border-[var(--line)] bg-white/90'
          }`}
        >
          <h3 className="font-display text-xl font-medium">Review queue</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {pendingTotal > 0
              ? 'These submissions still need a decision.'
              : 'You are caught up. Nothing pending right now.'}
          </p>
          <ul className="mt-5 space-y-3">
            <li className="flex items-center justify-between rounded-xl border border-black/5 bg-white/70 px-4 py-3">
              <span className="text-sm">Pending hospitals</span>
              <span className="font-display text-lg font-medium">{data.pending_hospitals}</span>
            </li>
            <li className="flex items-center justify-between rounded-xl border border-black/5 bg-white/70 px-4 py-3">
              <span className="text-sm">Pending blogs</span>
              <span className="font-display text-lg font-medium">{data.pending_blogs}</span>
            </li>
          </ul>
          {pendingTotal > 0 ? (
            <div className="mt-4 flex gap-2">
              <Link
                to="/hospitals"
                className="rounded-xl bg-teal-800 px-3 py-2 text-sm font-medium text-white hover:bg-teal-900"
              >
                Review hospitals
              </Link>
              <Link
                to="/blogs"
                className="rounded-xl border border-teal-800/20 px-3 py-2 text-sm font-medium text-teal-900 hover:bg-white"
              >
                Review blogs
              </Link>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
