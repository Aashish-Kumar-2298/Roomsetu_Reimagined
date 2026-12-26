import Link from 'next/link'
import { cookies } from 'next/headers'
import { ArrowRight, BadgeCheck, CalendarDays, Lock, MapPin, Sofa } from 'lucide-react'
import { HeroSection } from '@/components/hero-section'
import { HowToFindRoommatesSection } from '@/components/landing-sections'
import { FeaturesSection } from '@/components/features-section'
import { listRooms } from '@backend/india/server'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/india/auth'
import { getSafeImageUrl } from '@shared/security/url'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const cookieStore = await cookies()
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)
  const isAuthenticated = Boolean(session)

  // Public preview shows non-PII room cards only; clicking routes through sign-in if unauthenticated.
  const featuredRooms = listRooms({ limit: 3 })

  return (
    <>
      <HeroSection />

      {/* Featured Room Options on Landing Page */}
      <section id="featured-listings" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Featured listings
            </p>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink-primary sm:text-32">
              Rooms, flats & PGs across India
            </h2>
            <p className="text-[15px] text-ink-secondary">
              {isAuthenticated
                ? 'Click any card to open the full listing details.'
                : 'Preview available options — sign in to unlock all listings and full details.'}
            </p>
          </div>
          <Link
            href={isAuthenticated ? '/rooms' : '/login?next=/rooms'}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
          >
            {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-ink-secondary" />}
            <span>{isAuthenticated ? 'View all rooms' : 'Sign in to view all'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredRooms.map(room => {
            const targetHref = isAuthenticated
              ? `/rooms/${room.id}`
              : `/login?next=${encodeURIComponent(`/rooms/${room.id}`)}`
            return (
              <Link key={room.id} href={targetHref} className="group block h-full">
                <article className="card-tactile card-tactile-interactive flex h-full flex-col overflow-hidden rounded-2xl">
                  <div className="relative aspect-[16/10] overflow-hidden bg-subtle">
                    <img
                      src={getSafeImageUrl(room.photoUrl, '/flat-bedroom.jpg')}
                      alt={room.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-ink-primary shadow-sm">
                        {room.type}
                      </span>
                      {room.demo ? (
                        <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-sm">
                          Sample
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-2.5 py-1 text-[11px] font-medium text-accent-teal shadow-sm">
                          <svg
                            className="h-3 w-3"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M9 18l6-6-6-6m12 0l-6 6-6-6m-6 12l6-6-6-6" />
                          </svg>
                          Verified
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-ink-primary">
                          {room.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-secondary">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                          <span className="truncate">
                            {room.area}, {room.city}
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-base font-bold text-ink-primary">
                          ₹{room.rent.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[11px] text-ink-secondary">/month</p>
                      </div>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-default pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-xs font-medium capitalize text-ink-secondary">
                          <Sofa className="h-3 w-3 text-ink-muted" />
                          {room.furnishing.replace('_', ' ')}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                          <CalendarDays className="h-3 w-3 text-ink-muted" />
                          {room.availableFrom}
                        </span>
                      </div>
                      {!isAuthenticated && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary">
                          <Lock className="h-3 w-3" />
                          Sign in
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </Link>
            )
          })}
        </div>
      </section>

      <HowToFindRoommatesSection isAuthenticated={isAuthenticated} />
      <FeaturesSection />
    </>
  )
}