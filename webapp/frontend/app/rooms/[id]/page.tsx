import Link from 'next/link'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { ArrowLeft, BadgeCheck, MapPin, ShieldCheck } from 'lucide-react'
import { getRoom } from '@backend/india/server'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/india/auth'
import { getSafeImageUrl } from '@shared/security/url'
import { FlagForm } from '@/components/india/flag-form'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies()
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)
  if (!session) {
    return (
      <section className="mx-auto max-w-md px-4 py-20">
        <div className="card-tactile space-y-4 rounded-2xl p-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent-teal-soft text-accent-teal">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-semibold text-ink-primary">Sign in to view listing details</h1>
          <p className="text-sm text-ink-secondary">
            Room details are protected. Sign in to inspect full descriptions and report listings.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
            >
              Sign in
            </Link>
            <Link
              href="/rooms"
              className="inline-flex h-11 items-center rounded-xl border border-border-default bg-surface px-5 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Back to rooms
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const room = getRoom((await params).id)
  if (!room) notFound()
  const safePhoto = getSafeImageUrl(room.photoUrl, '/flat-bedroom.jpg')

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary">
        <ArrowLeft className="h-4 w-4" />
        Back to rooms
      </Link>

      <div className="relative overflow-hidden rounded-2xl border border-border-default bg-subtle">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={safePhoto} alt={room.title} className="h-72 w-full object-cover sm:h-96" />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-surface/95 px-3 py-1 text-xs font-medium uppercase text-ink-primary shadow-sm">
            {room.type}
          </span>
          {room.demo ? (
            <span className="rounded-full bg-surface/95 px-3 py-1 text-xs font-medium text-ink-secondary shadow-sm">
              Sample
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-3 py-1 text-xs font-medium text-accent-teal shadow-sm">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-ink-primary sm:text-3xl">
            {room.title}
          </h1>
          <p className="flex items-center gap-1.5 text-sm text-ink-secondary">
            <MapPin className="h-4 w-4 text-ink-muted" />
            {room.area}, {room.city}, {room.state}
          </p>
        </div>
        <div className="rounded-2xl border border-border-default bg-surface px-4 py-2.5 text-right shadow-sm">
          <p className="text-xl font-bold text-ink-primary">₹{room.rent.toLocaleString('en-IN')}</p>
          <p className="text-xs text-ink-secondary">per month</p>
        </div>
      </div>

      <div className="card-tactile grid grid-cols-2 gap-4 rounded-2xl p-5 sm:grid-cols-4">
        <div>
          <p className="text-xs font-medium text-ink-secondary">Deposit</p>
          <p className="mt-0.5 text-sm font-semibold text-ink-primary">₹{room.deposit.toLocaleString('en-IN')}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-ink-secondary">Available from</p>
          <p className="mt-0.5 text-sm font-semibold text-ink-primary">{room.availableFrom}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-ink-secondary">Furnishing</p>
          <p className="mt-0.5 text-sm font-semibold capitalize text-ink-primary">{room.furnishing.replace('_', ' ')}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-ink-secondary">Preference</p>
          <p className="mt-0.5 text-sm font-semibold capitalize text-ink-primary">{room.preference}</p>
        </div>
      </div>

      <div className="card-tactile space-y-2 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-ink-primary">About this space</h2>
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink-secondary">
          {room.description}
        </p>
      </div>

      <FlagForm id={room.id} />
    </article>
  )
}
