'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { indianStates, suggestedCities } from '@shared/india/locations'
import type { RoomInput } from '@shared/india/types'
import { VibeFields } from './vibe-fields'

const fieldCls =
  'h-11 w-full rounded-xl border border-border-default bg-subtle px-3.5 text-sm text-ink-primary placeholder:text-ink-muted'

function SectionCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="card-tactile rounded-2xl p-6">
      <div className="mb-5 border-b border-border-default pb-4">
        <h2 className="text-lg font-semibold text-ink-primary">{title}</h2>
        <p className="mt-0.5 text-sm text-ink-secondary">{description}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

export function RoomForm() {
  const router = useRouter()
  const [form, setForm] = useState<RoomInput>({
    title: '',
    description: '',
    state: 'Uttar Pradesh',
    city: 'Kanpur',
    area: '',
    rent: 0,
    deposit: 0,
    type: 'room',
    furnishing: 'furnished',
    preference: 'any',
    availableFrom: new Date().toISOString().slice(0, 10),
    photoUrl: '',
    gender: 'other',
    answers: {},
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [needsAuth, setNeedsAuth] = useState(false)

  function set<K extends keyof RoomInput>(key: K, value: RoomInput[K]) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNeedsAuth(false)
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.status === 401) {
        setNeedsAuth(true)
        throw new Error('Please sign in to publish a listing.')
      }
      if (!res.ok) throw new Error(data.error || 'Could not save the listing.')
      router.push('/rooms/' + data.room.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the listing.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <SectionCard title="Property details" description="A clear title and honest summary attract the best fit.">
        <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
          Listing title
          <input
            className={fieldCls}
            required
            minLength={4}
            maxLength={100}
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="Furnished room near campus"
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
          Description
          <textarea
            className="w-full rounded-xl border border-border-default bg-subtle p-3.5 text-sm text-ink-primary placeholder:text-ink-muted"
            required
            minLength={10}
            maxLength={2000}
            rows={4}
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Describe the room, shared kitchen, rules, and nearby transit."
          />
        </label>
      </SectionCard>

      <SectionCard title="Location & pricing" description="Add accurate locality, monthly rent, and move-in date.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            State or UT
            <select className={fieldCls} value={form.state} onChange={e => set('state', e.target.value as RoomInput['state'])}>
              {indianStates.map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            City
            <input className={fieldCls} required minLength={2} maxLength={80} list="form-cities" value={form.city} onChange={e => set('city', e.target.value)} />
            <datalist id="form-cities">
              {suggestedCities.map(c => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Area / locality
            <input className={fieldCls} required minLength={2} maxLength={100} value={form.area} onChange={e => set('area', e.target.value)} placeholder="Neighbourhood" />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Property type
            <select className={fieldCls} value={form.type} onChange={e => set('type', e.target.value as RoomInput['type'])}>
              {(['room', 'flat', 'pg', 'hostel'] as const).map(v => (
                <option key={v} value={v}>
                  {v.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Monthly rent (₹)
            <input className={fieldCls} type="number" required min={1} max={1000000} value={form.rent || ''} onChange={e => set('rent', Number(e.target.value))} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Deposit (₹)
            <input className={fieldCls} type="number" required min={0} max={10000000} value={form.deposit} onChange={e => set('deposit', Number(e.target.value))} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Furnishing
            <select className={fieldCls} value={form.furnishing} onChange={e => set('furnishing', e.target.value as RoomInput['furnishing'])}>
              <option value="unfurnished">Unfurnished</option>
              <option value="semi_furnished">Semi-furnished</option>
              <option value="furnished">Furnished</option>
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Roommate preference
            <select className={fieldCls} value={form.preference} onChange={e => set('preference', e.target.value as RoomInput['preference'])}>
              <option value="any">Any</option>
              <option value="women">Women</option>
              <option value="men">Men</option>
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary sm:col-span-2">
            Available from
            <input className={fieldCls} type="date" required value={form.availableFrom} onChange={e => set('availableFrom', e.target.value)} />
          </label>
        </div>
      </SectionCard>

      <SectionCard title="Photo & household vibe" description="Optional preferences power explainable compatibility scores.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Photo URL (optional)
            <input className={fieldCls} type="url" value={form.photoUrl} onChange={e => set('photoUrl', e.target.value)} placeholder="https://…" />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            Host gender (optional)
            <select className={fieldCls} value={form.gender} onChange={e => set('gender', e.target.value as RoomInput['gender'])}>
              <option value="other">Prefer not to say</option>
              <option value="woman">Woman</option>
              <option value="man">Man</option>
              <option value="non_binary">Non-binary</option>
            </select>
          </label>
        </div>

        <details className="rounded-xl border border-border-default bg-surface p-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink-primary">
            Household vibe & dealbreakers
          </summary>
          <p className="my-3 text-xs text-ink-secondary">
            These preferences are matched server-side and shown publicly with the listing.
          </p>
          <VibeFields answers={form.answers || {}} onChange={answers => set('answers', answers)} />
        </details>

        <p className="text-xs text-ink-secondary">
          Listings are public — leave out phone numbers and other private contact details.
        </p>
      </SectionCard>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#DC2626] dark:bg-[#2E1414]">
          <span>{error}</span>
          {needsAuth && (
            <Link href="/login" className="shrink-0 font-semibold underline">
              Sign in
            </Link>
          )}
        </div>
      )}

      <button
        disabled={busy}
        type="submit"
        className="h-12 w-full rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover disabled:opacity-60"
      >
        {busy ? 'Publishing…' : 'Publish listing'}
      </button>
    </form>
  )
}
