import { Banknote, Compass, Flag, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react'

const features = [
  {
    icon: Compass,
    title: 'Nationwide discovery',
    description: 'Search every Indian state and UT by city, locality, property type, and move-in window.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Explainable vibe scores',
    description: 'Weighted compatibility across sleep, cleanliness, food, noise, guests, and social mood.',
  },
  {
    icon: ShieldCheck,
    title: 'Server-verified dealbreakers',
    description: 'Budget bounds and dealbreaker rules are enforced on the API, never just in the browser.',
  },
  {
    icon: Users,
    title: 'Find a flat together',
    description: 'Meet seekers heading to the same city and swipe through ranked flatmate profiles.',
  },
  {
    icon: Banknote,
    title: 'Transparent monthly rents',
    description: 'Compare rent, deposit, and furnishing side by side with zero hidden brokerage.',
  },
  {
    icon: Flag,
    title: 'Community reporting',
    description: 'Flag inaccurate or suspicious listings directly for moderation review.',
  },
]

export function FeaturesSection() {
  return (
    <section className="border-t border-border-default bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-teal">
            Built for everyday living
          </p>
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink-primary sm:text-[28px]">
            Everything you need to move in with confidence
          </h2>
          <p className="text-[15px] text-ink-secondary">
            Clean filters, honest compatibility scores, and thoughtful defaults across desktop and mobile.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-border-default bg-canvas p-6 transition-colors duration-150 hover:border-border-strong"
            >
              <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-surface text-ink-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
