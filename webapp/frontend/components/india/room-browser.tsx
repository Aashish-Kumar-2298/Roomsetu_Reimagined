'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { indianStates, suggestedCities } from '@shared/india/locations'
import type { Room } from '@shared/india/types'
import { RoomCard } from './room-card'

const inputCls =
  'h-11 w-full rounded-xl border border-border-default bg-subtle px-3.5 text-sm text-ink-primary placeholder:text-ink-muted'

export function RoomBrowser({ preview = false, initialCity = '' }: { preview?: boolean; initialCity?: string }) {
  const [state, setState] = useState('')
  const [city, setCity] = useState(initialCity)
  const [area, setArea] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [type, setType] = useState('')
  const [query, setQuery] = useState(() => (initialCity ? new URLSearchParams({ city: initialCity }).toString() : ''))
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [needsAuth, setNeedsAuth] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [moreLoading, setMoreLoading] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    setNeedsAuth(false)
    fetch('/api/rooms?' + query, { signal: controller.signal })
      .then(async res => {
        if (res.status === 401) {
          setNeedsAuth(true)
          throw new Error('AUTH_REQUIRED')
        }
        if (!res.ok) throw new Error('Could not load rooms.')
        const data: { rooms: Room[] } = await res.json()
        setRooms(preview ? data.rooms.slice(0, 3) : data.rooms)
        setHasMore(!preview && data.rooms.length === 100)
      })
      .catch(e => {
        if (e.name !== 'AbortError') {
          setError(e.message === 'AUTH_REQUIRED' ? 'Sign in to browse live room listings.' : 'Could not load rooms. Please try again.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [query, preview])

  function search(e: FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries({ state, city: city.trim(), area: area.trim(), maxRent, type })) {
      if (value) params.set(key, value)
    }
    setQuery(params.toString())
  }

  function clear() {
    setState('')
    setCity('')
    setArea('')
    setMaxRent('')
    setType('')
    setQuery('')
  }

  function selectType(value: string) {
    setType(value)
    const params = new URLSearchParams(query)
    if (value) params.set('type', value)
    else params.delete('type')
    setQuery(params.toString())
  }

  async function more() {
    setMoreLoading(true)
    setError('')
    try {
      const params = new URLSearchParams(query)
      params.set('offset', String(rooms.length))
      const res = await fetch('/api/rooms?' + params)
      if (!res.ok) throw new Error()
      const data: { rooms: Room[] } = await res.json()
      setRooms(r => [...r, ...data.rooms])
      setHasMore(data.rooms.length === 100)
    } catch {
      setError('Could not load more rooms. Please try again.')
    } finally {
      setMoreLoading(false)
    }
  }

  return (
    <section id={preview ? 'featured-listings' : undefined} className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      {!preview ? (
        <>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                India-wide listings
              </p>
              <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">
                Browse rooms
              </h1>
              <p className="text-[15px] text-ink-secondary">
                Explore rooms, flats, PGs, and hostels across every state and UT.
              </p>
            </div>
            <Link
              href="/rooms/new"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
            >
              <Plus className="h-4 w-4" />
              List a room
            </Link>
          </div>

          {/* Type filter pills */}
          <div className="mb-5 flex flex-wrap gap-2" aria-label="Property types">
            {[
              ['', 'All'],
              ['room', 'Rooms'],
              ['flat', 'Flats'],
              ['pg', 'PGs'],
              ['hostel', 'Hostels'],
            ].map(([value, label]) => {
              const active = type === value
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectType(value)}
                  className={`h-9 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? 'border-brand bg-brand-soft text-brand-text'
                      : 'border-border-default bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {/* Filter Card */}
          <form onSubmit={search} className="card-tactile mb-8 rounded-2xl p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-primary">
              <SlidersHorizontal className="h-4 w-4 text-ink-secondary" />
              <span>Filters</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1.5 text-xs font-medium text-ink-secondary">
                State or UT
                <select className={inputCls} value={state} onChange={e => setState(e.target.value)}>
                  <option value="">All states</option>
                  {indianStates.map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-medium text-ink-secondary">
                City
                <input
                  className={inputCls}
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  list="india-cities"
                  placeholder="Any city"
                />
                <datalist id="india-cities">
                  {suggestedCities.map(c => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </label>
              <label className="space-y-1.5 text-xs font-medium text-ink-secondary">
                Area
                <input
                  className={inputCls}
                  value={area}
                  onChange={e => setArea(e.target.value)}
                  placeholder="Any locality"
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-ink-secondary">
                Max rent (₹/mo)
                <input
                  className={inputCls}
                  type="number"
                  min="1"
                  value={maxRent}
                  onChange={e => setMaxRent(e.target.value)}
                  placeholder="Any budget"
                />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-ink-primary px-4 text-sm font-semibold text-surface transition-opacity hover:opacity-90 dark:text-canvas"
              >
                <Search className="h-4 w-4" />
                Apply filters
              </button>
              <button
                type="button"
                onClick={clear}
                className="inline-flex h-10 items-center rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
              >
                Clear filters
              </button>
            </div>
          </form>
        </>
      ) : (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Featured listings
            </p>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink-primary sm:text-[28px]">
              Explore rooms across India
            </h2>
          </div>
          <Link
            href="/rooms"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border-default bg-surface">
              <div className="aspect-[16/10] animate-pulse bg-subtle" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-2/3 animate-pulse rounded bg-subtle" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-subtle" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="card-tactile flex flex-col items-center rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-ink-primary">{error}</p>
          {needsAuth && (
            <Link
              href="/login"
              className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand px-5 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
            >
              Sign in to continue
            </Link>
          )}
        </div>
      ) : rooms.length ? (
        <>
          {!preview && (
            <p className="mb-4 text-sm font-medium text-ink-secondary">
              {rooms.length} {rooms.length === 1 ? 'listing' : 'listings'}
            </p>
          )}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map(r => (
              <RoomCard key={r.id} room={r} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={more}
                disabled={moreLoading}
                className="h-11 rounded-xl border border-border-default bg-surface px-6 text-sm font-semibold text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle disabled:opacity-60"
              >
                {moreLoading ? 'Loading…' : 'Load more rooms'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card-tactile rounded-2xl p-10 text-center">
          <h2 className="text-lg font-semibold text-ink-primary">No rooms match these filters</h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Try widening your city or budget, or publish the first room here.
          </p>
          <Link
            href="/rooms/new"
            className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-hover"
          >
            List a room
          </Link>
        </div>
      )}
    </section>
  )
}
