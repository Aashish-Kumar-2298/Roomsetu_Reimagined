import Link from 'next/link'
import { ArrowRight, Home, SlidersHorizontal, UserPlus, Users } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Create your account & set your vibe',
    description:
      'Answer 10 quick lifestyle questions once during signup — sleep, food, cleanliness, guests, noise, and dealbreakers.',
  },
  {
    number: '02',
    icon: Users,
    title: 'Swipe roommates & partners',
    description:
      'Explore ranked people cards displaying match %, shared reasons, heads-up differences, and every vibe trait. Swipe right to save or left to pass.',
  },
  {
    number: '03',
    icon: SlidersHorizontal,
    title: 'Adjust anytime in Manage Account',
    description:
      'Change your profile or update any vibe answer in Manage Account without losing your account. Matches recalculate automatically.',
  },
]

export function HowToFindRoommatesSection({ isAuthenticated }: { isAuthenticated: boolean }) {
  const ctaHref = isAuthenticated ? '/roommates' : '/register'
  const ctaLabel = isAuthenticated ? 'Start swiping roommates' : 'Create account to start'

  return (
    <section className="border-t border-border-default bg-canvas py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-teal">
              How it works
            </p>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink-primary sm:text-[32px]">
              How to find roommates & flat partners
            </h2>
            <p className="text-[15px] text-ink-secondary">
              Whether you already have a room or want to team up and rent a flat together, Roomsetu
              matches you on lifestyle first.
            </p>
          </div>
          <Link
            href={ctaHref}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 3-Step Flow */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <div
              key={number}
              className="card-tactile flex flex-col gap-4 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold tracking-widest text-ink-muted">
                  STEP {number}
                </span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Two Ways to Match: Roommate vs Flat Partner */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
          <div className="card-tactile flex flex-col justify-between gap-5 rounded-2xl p-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-text">
                <Home className="h-3.5 w-3.5" />
                Browse Rooms
              </span>
              <h3 className="text-lg font-semibold text-ink-primary">
                Already know what room you want?
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Sign in to open the full Rooms grid — filter by state, city, area, property type,
                and rent. Click any card for the complete listing details (no swipe gestures).
              </p>
            </div>
            <Link
              href={isAuthenticated ? '/rooms' : '/login?next=/rooms'}
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
            >
              <span>{isAuthenticated ? 'Browse all rooms' : 'Sign in to browse rooms'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="card-tactile flex flex-col justify-between gap-5 rounded-2xl p-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-teal-soft px-3 py-1 text-xs font-medium text-accent-teal">
                <Users className="h-3.5 w-3.5" />
                Roommates & Partners
              </span>
              <h3 className="text-lg font-semibold text-ink-primary">
                Want to find a flat together?
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Sign in to swipe through people heading to the same city and budget range. Inspect
                their sleep schedule, food, cleanliness, and social mood right on each card before saving.
              </p>
            </div>
            <Link
              href={isAuthenticated ? '/roommates' : '/login?next=/roommates'}
              className="inline-flex h-10 w-fit items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
            >
              <span>{isAuthenticated ? 'Open roommate deck' : 'Sign in for roommates'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
