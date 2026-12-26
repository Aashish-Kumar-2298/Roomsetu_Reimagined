'use client'
import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { indianStates, suggestedCities } from '@shared/india/locations'
import { formatVibeAnswers } from '@shared/india/quiz'
import type { Roommate, RoommateInput } from '@shared/india/types'
import type { MatchScore } from '@shared/matching/score'
import { useAuthStore } from '@/lib/auth-store'
import { VibeFields } from './vibe-fields'
import { FlatmateDeck } from './flatmate-deck'

type Result = { profile: Roommate; result: Extract<MatchScore, { eligible: true }> }

const fieldCls =
  'mt-1.5 h-11 w-full rounded-xl border border-border-default bg-subtle px-3.5 text-sm text-ink-primary placeholder:text-ink-muted'

export function RoommateFinder() {
  const { user, isAuthenticated } = useAuthStore()
  const [publish, setPublish] = useState(false)
  const [form, setForm] = useState<RoommateInput>({
    name: '',
    age: 21,
    bio: '',
    state: 'Uttar Pradesh',
    city: 'Kanpur',
    area: 'Kalyanpur',
    minRent: 5000,
    maxRent: 10000,
    date: new Date().toISOString().slice(0, 10),
    gender: 'other',
    preference: 'any',
    answers: {},
  })

  // Auto-populate roommate matching answers from the account's saved vibe preferences.
  useEffect(() => {
    if (user?.answers && Object.keys(user.answers).length > 0) {
      setForm(f => ({
        ...f,
        name: f.name || user.name || '',
        city: user.city || f.city,
        answers: Object.keys(f.answers).length ? f.answers : user.answers || {},
      }))
    }
  }, [user])

  const savedVibeTraits = formatVibeAnswers(form.answers)
  const [results, setResults] = useState<Result[] | null>(null)
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)
  const [needsAuth, setNeedsAuth] = useState(false)
  const [busy, setBusy] = useState(false)

  function set<K extends keyof RoommateInput>(key: K, value: RoommateInput[K]) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setStatus('')
    setIsError(false)
    setNeedsAuth(false)
    try {
      const res = await fetch(publish ? '/api/roommates' : '/api/roommates/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.status === 401) {
        setNeedsAuth(true)
        throw new Error('Please sign in to continue.')
      }
      if (!res.ok) throw new Error('Check your details and budget range.')
      if (publish) {
        setStatus('Your public profile was published.')
        setPublish(false)
        setResults(null)
      } else {
        setResults(data.results)
      }
    } catch (e) {
      setIsError(true)
      setStatus(e instanceof Error ? e.message : 'Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          Roommates
        </p>
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">
          Find roommates
        </h1>
        <p className="text-[15px] text-ink-secondary">
          Swipeable roommate cards ranked using the lifestyle vibe saved in your account.
        </p>
      </div>

      {isAuthenticated && savedVibeTraits.length > 0 && (
        <div className="card-tactile flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-secondary">
              Matching with your saved vibe
            </p>
            <div className="flex flex-wrap gap-1.5">
              {savedVibeTraits.slice(0, 5).map(t => (
                <span key={t.key} className="rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                  {`${t.label}: ${t.value}`}
                </span>
              ))}
              {savedVibeTraits.length > 5 && (
                <span className="rounded-full bg-subtle px-2.5 py-1 text-xs text-ink-muted">
                  +{savedVibeTraits.length - 5} more
                </span>
              )}
            </div>
          </div>
          <Link
            href="/account"
            className="text-xs font-semibold text-ink-primary underline underline-offset-4 hover:text-brand-text"
          >
            Manage account
          </Link>
        </div>
      )}

      {/* Segmented Toggle */}
      <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
        <button
          type="button"
          onClick={() => {
            setPublish(false)
            setStatus('')
          }}
          className={`h-9 rounded-[10px] px-4 text-sm font-medium transition-colors ${
            !publish ? 'bg-surface text-ink-primary shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
          }`}
        >
          Search profiles
        </button>
        <button
          type="button"
          onClick={() => {
            setPublish(true)
            setStatus('')
          }}
          className={`h-9 rounded-[10px] px-4 text-sm font-medium transition-colors ${
            publish ? 'bg-surface text-ink-primary shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
          }`}
        >
          Publish profile
        </button>
      </div>

      {(!results || publish) && (
        <form onSubmit={submit} className="card-tactile space-y-4 rounded-2xl p-6">
          {publish && (
            <div className="space-y-4 border-b border-border-default pb-4">
              <p className="text-xs text-ink-secondary">
                Your profile and vibe answers are public. Use a first name or nickname and omit contact details.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="text-sm font-medium text-ink-primary sm:col-span-2">
                  Name or nickname
                  <input className={fieldCls} required minLength={2} maxLength={50} value={form.name} onChange={e => set('name', e.target.value)} />
                </label>
                <label className="text-sm font-medium text-ink-primary">
                  Age
                  <input className={fieldCls} type="number" min={18} max={100} required value={form.age} onChange={e => set('age', Number(e.target.value))} />
                </label>
              </div>
              <label className="block text-sm font-medium text-ink-primary">
                Short bio
                <textarea
                  className="mt-1.5 w-full rounded-xl border border-border-default bg-subtle p-3 text-sm text-ink-primary placeholder:text-ink-muted"
                  required
                  minLength={10}
                  maxLength={500}
                  rows={3}
                  value={form.bio}
                  onChange={e => set('bio', e.target.value)}
                />
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-ink-primary">
              State or UT
              <select className={fieldCls} value={form.state} onChange={e => set('state', e.target.value as RoommateInput['state'])}>
                {indianStates.map(v => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-ink-primary">
              City
              <input className={fieldCls} list="flatmate-cities" required minLength={2} value={form.city} onChange={e => set('city', e.target.value)} />
              <datalist id="flatmate-cities">
                {suggestedCities.map(v => (
                  <option key={v} value={v} />
                ))}
              </datalist>
            </label>
            <label className="text-sm font-medium text-ink-primary sm:col-span-2">
              Preferred area
              <input className={fieldCls} required minLength={2} value={form.area} onChange={e => set('area', e.target.value)} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Min budget (₹)
              <input className={fieldCls} type="number" min={0} required value={form.minRent} onChange={e => set('minRent', Number(e.target.value))} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Max budget (₹)
              <input className={fieldCls} type="number" min={1} required value={form.maxRent} onChange={e => set('maxRent', Number(e.target.value))} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Move-in date
              <input className={fieldCls} type="date" required value={form.date} onChange={e => set('date', e.target.value)} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Your gender
              <select className={fieldCls} value={form.gender} onChange={e => set('gender', e.target.value as RoommateInput['gender'])}>
                <option value="other">Prefer not to say</option>
                <option value="woman">Woman</option>
                <option value="man">Man</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </label>
            <label className="text-sm font-medium text-ink-primary sm:col-span-2">
              Flatmate preference
              <select className={fieldCls} value={form.preference} onChange={e => set('preference', e.target.value as RoommateInput['preference'])}>
                <option value="any">Any</option>
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </label>
          </div>

          <details className="rounded-xl border border-border-default bg-surface p-4">
            <summary className="cursor-pointer text-sm font-semibold text-ink-primary">
              Lifestyle answers & dealbreakers
            </summary>
            <div className="mt-4">
              <VibeFields answers={form.answers} onChange={v => set('answers', v)} />
            </div>
          </details>

          <button
            disabled={busy}
            type="submit"
            className="h-12 w-full rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            {busy ? 'Please wait…' : publish ? 'Publish profile' : 'Find flatmates'}
          </button>
        </form>
      )}

      {status && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
            isError
              ? 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2E1414]'
              : 'bg-accent-teal-soft text-accent-teal'
          }`}
        >
          <span>{status}</span>
          {needsAuth && (
            <Link href="/login" className="shrink-0 font-semibold underline">
              Sign in
            </Link>
          )}
        </div>
      )}

      {results && !publish && <FlatmateDeck entries={results} onEdit={() => setResults(null)} />}
    </section>
  )
}
