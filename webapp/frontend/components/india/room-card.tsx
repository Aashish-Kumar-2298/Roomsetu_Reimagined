import Link from 'next/link'
import { BadgeCheck, CalendarDays, MapPin, Sofa } from 'lucide-react'
import type { Room } from '@shared/india/types'
import { getSafeImageUrl } from '@shared/security/url'

export function RoomCard({ room }: { room: Room }) {
  const imageSrc = getSafeImageUrl(room.photoUrl, '/flat-bedroom.jpg')

  return (
    <Link href={`/rooms/${room.id}`} className="group block h-full">
      <article className="card-tactile card-tactile-interactive flex h-full flex-col overflow-hidden rounded-2xl">
        <div className="relative aspect-[16/10] overflow-hidden bg-subtle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={room.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-ink-primary shadow-sm">
              {room.type}
            </span>
            {room.preference !== 'any' && (
              <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-primary shadow-sm">
                {room.preference === 'women' ? 'Women' : 'Men'}
              </span>
            )}
            {room.demo ? (
              <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-sm">
                Sample
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-2.5 py-1 text-[11px] font-medium text-accent-teal shadow-sm">
                <BadgeCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-ink-primary">{room.title}</h3>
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

          <div className="mt-auto flex flex-wrap gap-1.5 border-t border-border-default pt-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-xs font-medium capitalize text-ink-secondary">
              <Sofa className="h-3 w-3 text-ink-muted" />
              {room.furnishing.replace('_', ' ')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
              <CalendarDays className="h-3 w-3 text-ink-muted" />
              {room.availableFrom}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
