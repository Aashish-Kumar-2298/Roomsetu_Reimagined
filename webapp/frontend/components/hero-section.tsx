'use client'

import Link from 'next/link'
import { ArrowRight, BadgeCheck, LogIn, MapPin, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { useAuthStore } from '@/lib/auth-store'

const highlights = [
  { value: '36', label: 'States & UTs' },
  { value: '10', label: 'Vibe traits at signup' },
  { value: '0%', label: 'Brokerage fees' },
]

export function HeroSection() {
  const { isAuthenticated } = useAuthStore()

  return (
    <section className="border-b border-border-default bg-canvas">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:py-24">
        {/* Left: Landing Entry — Login / Create Account */}
        <div className="space-y-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-default bg-accent-teal-soft px-3 py-1 text-xs font-medium text-accent-teal">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Rooms & Roommates across India</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-ink-primary sm:text-5xl lg:text-[56px]">
              Find your room.
              <br />
              Swipe roommates who match your vibe.
            </h1>
            <p className="max-w-xl text-[15px] leading-relaxed text-ink-secondary sm:text-base">
              Browse all rooms in a clean filterable grid with full details on click, and swipe
              through roommate cards ranked by the lifestyle vibe you set during signup.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  href="/rooms"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-on-primary transition-colors duration-150 hover:bg-brand-hover"
                >
                  <span>Browse rooms</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/roommates"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-border-default bg-surface px-6 text-sm font-semibold text-ink-primary transition-colors duration-150 hover:border-border-strong hover:bg-subtle"
                >
                  <Users className="h-4 w-4 text-ink-secondary" />
                  <span>Find roommates</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-on-primary transition-colors duration-150 hover:bg-brand-hover"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create account</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-border-default bg-surface px-6 text-sm font-semibold text-ink-primary transition-colors duration-150 hover:border-border-strong hover:bg-subtle"
                >
                  <LogIn className="h-4 w-4 text-ink-secondary" />
                  <span>Sign in</span>
                </Link>
              </>
            )}
          </div>

          <div className="grid max-w-md grid-cols-3 gap-6 border-t border-border-default pt-6">
            {highlights.map(item => (
              <div key={item.label}>
                <p className="text-2xl font-bold tracking-[-0.02em] text-ink-primary">
                  {item.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-ink-secondary">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Clean Room Preview Card */}
        <div className="lg:col-span-5">
          <div className="card-tactile overflow-hidden rounded-2xl p-4 sm:p-5">
            <div className="relative overflow-hidden rounded-2xl bg-subtle">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/modern-flat-living-room.jpg"
                alt="Furnished shared flat living room"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-accent-teal shadow-sm">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
                <span className="rounded-full bg-surface/95 px-2.5 py-1 text-xs font-medium text-ink-primary shadow-sm">
                  Flat
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-ink-primary">
                    Sunlit 2BHK shared flat
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-secondary">
                    <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                    Kalyanpur, Kanpur
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-ink-primary">₹8,500</p>
                  <p className="text-xs text-ink-secondary">/month</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-text">
                  Click for full details
                </span>
                <span className="rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                  Furnished
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
