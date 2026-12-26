import Link from 'next/link'

const quickLinks = [
  { label: 'Rooms', href: '/rooms' },
  { label: 'Roommates', href: '/roommates' },
  { label: 'List a room', href: '/rooms/new' },
  { label: 'Create account', href: '/register' },
]

const topCities = ['Kanpur', 'Lucknow', 'Delhi', 'Mumbai', 'Bengaluru']

export function Footer() {
  return (
    <footer className="border-t border-border-default bg-surface py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-ink-primary text-sm font-bold text-surface dark:text-canvas">
                R
              </span>
              <span className="text-[17px] font-bold tracking-[-0.02em] text-ink-primary">
                Roomsetu
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
              Rooms, shared flats, PGs, and compatible flatmates across India. Clear pricing,
              honest lifestyle matching.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-primary">
              Explore
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ink-secondary transition-colors duration-150 hover:text-ink-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-primary">
              Popular cities
            </h4>
            <ul className="space-y-2.5">
              {topCities.map(city => (
                <li key={city}>
                  <Link
                    href={`/rooms?city=${encodeURIComponent(city)}`}
                    className="text-sm text-ink-secondary transition-colors duration-150 hover:text-ink-primary"
                  >
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border-default pt-6 text-xs text-ink-secondary sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Roomsetu. Built for students and young professionals.</p>
          <p className="text-ink-muted">India-wide preview · Zero brokerage</p>
        </div>
      </div>
    </footer>
  )
}
