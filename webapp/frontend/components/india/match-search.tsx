'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Heart, MapPin, RotateCcw, X } from 'lucide-react'
import { indianStates, suggestedCities } from '@shared/india/locations'
import { vibeQuestions } from '@shared/india/quiz'
import type { IndianState } from '@shared/india/locations'
import type { Room } from '@shared/india/types'
import type { Answers, Gender, Preference } from '@shared/matching/types'
import type { MatchScore } from '@shared/matching/score'
import { getSafeImageUrl } from '@shared/security/url'

type Search = {
  state: IndianState
  city: string
  area: string
  minRent: number
  maxRent: number
  date: string
  gender: Gender
  preference: Preference
  answers: Answers
}
type Result = { room: Room; result: Extract<MatchScore, { eligible: true }> }

const initial = (): Search => ({
  state: 'Uttar Pradesh',
  city: 'Kanpur',
  area: '',
  minRent: 3000,
  maxRent: 12000,
  date: new Date().toISOString().slice(0, 10),
  gender: 'other',
  preference: 'any',
  answers: {},
})

const fieldCls =
  'mt-1.5 h-11 w-full rounded-xl border border-border-default bg-subtle px-3.5 text-sm text-ink-primary placeholder:text-ink-muted'

export function MatchSearch() {
  const [search, setSearch] = useState<Search>(initial)
  const [step, setStep] = useState(-1)
  const [ready, setReady] = useState(false)
  const [results, setResults] = useState<Result[]>([])
  const [decisions, setDecisions] = useState<{ id: string; like: boolean }[]>([])
  const [showSaved, setShowSaved] = useState(false)
  const [error, setError] = useState('')
  const [needsAuth, setNeedsAuth] = useState(false)
  const [busy, setBusy] = useState(false)
  const touch = useRef<number | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('roomsetu-india-search')
      if (raw) {
        const saved = JSON.parse(raw)
        if (saved.search) setSearch(saved.search)
        if (Array.isArray(saved.decisions)) setDecisions(saved.decisions)
        if (typeof saved.step === 'number') setStep(Math.min(saved.step, vibeQuestions.length - 1))
      }
    } catch {
      /* Fresh search works if storage is unavailable. */
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem('roomsetu-india-search', JSON.stringify({ search, step, decisions }))
      } catch {}
    }
  }, [search, step, decisions, ready])

  function set<K extends keyof Search>(key: K, value: Search[K]) {
    setSearch(s => ({ ...s, [key]: value }))
  }

  async function runWith(value: Search) {
    setBusy(true)
    setError('')
    setNeedsAuth(false)
    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      })
      if (res.status === 401) {
        setNeedsAuth(true)
        setError('Please sign in to find vibe matches.')
        return
      }
      if (!res.ok) throw new Error()
      setResults((await res.json()).results)
      setStep(vibeQuestions.length)
      setShowSaved(false)
    } catch {
      setError('Check your preferences and try again.')
    } finally {
      setBusy(false)
    }
  }

  function answer(value?: string | number) {
    const key = vibeQuestions[step].key
    const answers = { ...search.answers }
    if (value === undefined) delete answers[key]
    else answers[key] = { value, dealbreaker: answers[key]?.dealbreaker || false }
    set('answers', answers)
  }

  function next(skip = false) {
    if (skip) answer()
    if (step === vibeQuestions.length - 1) {
      const answers = { ...search.answers }
      if (skip) delete answers[vibeQuestions[step].key]
      if (skip) set('answers', answers)
      void runWith({ ...search, answers })
    } else {
      setStep(step + 1)
    }
  }

  const q = vibeQuestions[step]
  const current = results.find(r => !decisions.some(d => d.id === r.room.id))
  const saved = results.filter(r => decisions.some(d => d.id === r.room.id && d.like))

  function decide(like: boolean) {
    if (current) setDecisions(d => [...d, { id: current.room.id, like }])
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-sm text-ink-secondary">
        Loading preferences…
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary">
          <ArrowLeft className="h-4 w-4" />
          Browse all rooms
        </Link>
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">Vibe match</h1>
        <p className="text-[15px] text-ink-secondary">
          Set your practical filters, answer a quick quiz, and get ranked rooms with clear reasons.
        </p>
      </div>

      {step === -1 ? (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            setStep(0)
          }}
          className="card-tactile space-y-4 rounded-2xl p-6"
        >
          <div className="border-b border-border-default pb-3">
            <h2 className="text-lg font-semibold text-ink-primary">Location & budget</h2>
            <p className="text-xs text-ink-secondary">Hard filters verified directly on the server.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-ink-primary">
              State or UT
              <select className={fieldCls} value={search.state} onChange={e => set('state', e.target.value as IndianState)}>
                {indianStates.map(v => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-ink-primary">
              City
              <input className={fieldCls} required minLength={2} value={search.city} list="match-cities" onChange={e => set('city', e.target.value)} />
              <datalist id="match-cities">
                {suggestedCities.map(v => (
                  <option key={v} value={v} />
                ))}
              </datalist>
            </label>
            <label className="text-sm font-medium text-ink-primary sm:col-span-2">
              Preferred area (optional)
              <input className={fieldCls} value={search.area} onChange={e => set('area', e.target.value)} placeholder="e.g. Kalyanpur" />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Min rent (₹)
              <input className={fieldCls} type="number" min={0} required value={search.minRent} onChange={e => set('minRent', Number(e.target.value))} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Max rent (₹)
              <input className={fieldCls} type="number" min={1} required value={search.maxRent} onChange={e => set('maxRent', Number(e.target.value))} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Move-in date
              <input className={fieldCls} type="date" required value={search.date} onChange={e => set('date', e.target.value)} />
            </label>
            <label className="text-sm font-medium text-ink-primary">
              Your gender
              <select className={fieldCls} value={search.gender} onChange={e => set('gender', e.target.value as Gender)}>
                <option value="other">Prefer not to say</option>
                <option value="woman">Woman</option>
                <option value="man">Man</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </label>
            <label className="text-sm font-medium text-ink-primary sm:col-span-2">
              Host gender preference
              <select className={fieldCls} value={search.preference} onChange={e => set('preference', e.target.value as Preference)}>
                <option value="any">Any</option>
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
          >
            Continue to quiz
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      ) : q ? (
        <div className="card-tactile space-y-5 rounded-2xl p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
              <span>
                Question {step + 1} of {vibeQuestions.length}
              </span>
              <span>{Math.round(((step + 1) / vibeQuestions.length) * 100)}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full rounded-full bg-brand transition-all duration-200"
                style={{ width: `${((step + 1) / vibeQuestions.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-ink-primary">{q.prompt}</h2>
            {q.scaleHint && <p className="text-xs text-ink-secondary">{q.scaleHint}</p>}
          </div>

          <div className="space-y-2">
            {q.options.map(([v, label]) => {
              const selected = search.answers[q.key]?.value === v
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => answer(v)}
                  className={`flex h-12 w-full items-center justify-between rounded-xl border px-4 text-left text-sm font-medium transition-colors duration-150 ${
                    selected
                      ? 'border-brand bg-brand-soft text-brand-text'
                      : 'border-border-default bg-canvas text-ink-primary hover:border-border-strong hover:bg-subtle'
                  }`}
                >
                  <span>{q.kind === 'scale' ? `${v} · ${label}` : label}</span>
                  <span className="text-xs">{selected ? 'Selected' : ''}</span>
                </button>
              )
            })}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-default bg-canvas px-3.5 py-2.5 text-sm text-ink-secondary">
            <input
              type="checkbox"
              disabled={!search.answers[q.key]}
              checked={search.answers[q.key]?.dealbreaker || false}
              onChange={e => {
                const a = search.answers[q.key]
                if (a) set('answers', { ...search.answers, [q.key]: { ...a, dealbreaker: e.target.checked } })
              }}
              className="h-4 w-4 rounded border-border-strong accent-[#84CC16] disabled:opacity-40"
            />
            <span>Mark as dealbreaker (exclude mismatches)</span>
          </label>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="h-11 rounded-xl border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              Back
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => next(true)}
              className="h-11 rounded-xl border border-border-default bg-surface px-4 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary"
            >
              Skip
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => next()}
              className="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {busy ? 'Matching…' : step === vibeQuestions.length - 1 ? 'See matches' : 'Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStep(-1)}
              className="h-9 rounded-full border border-border-default bg-surface px-3.5 text-xs font-medium text-ink-primary hover:bg-subtle"
            >
              Edit preferences
            </button>
            <button
              type="button"
              onClick={() => setShowSaved(!showSaved)}
              className={`h-9 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                showSaved
                  ? 'border-brand bg-brand-soft text-brand-text'
                  : 'border-border-default bg-surface text-ink-primary hover:bg-subtle'
              }`}
            >
              {showSaved ? 'Show deck' : `Saved (${saved.length})`}
            </button>
            <button
              type="button"
              onClick={() => setDecisions(d => d.slice(0, -1))}
              disabled={!decisions.length}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-border-default bg-surface px-3.5 text-xs font-medium text-ink-secondary hover:bg-subtle disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
          </div>

          {showSaved ? (
            <div className="space-y-3">
              {saved.length ? (
                saved.map(r => (
                  <Link
                    key={r.room.id}
                    href={'/rooms/' + r.room.id}
                    className="card-tactile flex items-center justify-between rounded-2xl p-4 hover:border-border-strong"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink-primary">{r.room.title}</p>
                      <p className="text-xs text-ink-secondary">
                        {r.room.area}, {r.room.city}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-ink-primary">
                      ₹{r.room.rent.toLocaleString('en-IN')}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="card-tactile rounded-2xl p-8 text-center text-sm text-ink-secondary">
                  No saved rooms in this search yet.
                </p>
              )}
            </div>
          ) : current ? (
            <article
              className="card-tactile overflow-hidden rounded-2xl"
              onTouchStart={e => {
                touch.current = e.touches[0].clientX
              }}
              onTouchEnd={e => {
                if (touch.current !== null) {
                  const dx = e.changedTouches[0].clientX - touch.current
                  if (Math.abs(dx) > 75) decide(dx > 0)
                }
                touch.current = null
              }}
            >
              <div className="relative aspect-[16/10] bg-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getSafeImageUrl(current.room.photoUrl, '/flat-bedroom.jpg')}
                  alt={current.room.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-text shadow-sm">
                  {current.result.score === null ? 'Unscored' : `${current.result.score}% match`}
                </span>
              </div>
              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-ink-primary">
                      {current.room.title}
                      {current.room.demo && <span className="ml-2 text-xs font-normal text-ink-muted">Sample</span>}
                    </h2>
                    <p className="mt-1 flex items-center gap-1 text-sm text-ink-secondary">
                      <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                      {current.room.area}, {current.room.city}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-ink-primary">
                    ₹{current.room.rent.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-ink-secondary">/mo</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {current.result.reasons.map(r => (
                    <span key={r} className="rounded-full bg-accent-teal-soft px-2.5 py-1 text-xs font-medium text-accent-teal">
                      {r}
                    </span>
                  ))}
                  {current.result.headsUp && (
                    <span className="rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                      Heads-up: {current.result.headsUp}
                    </span>
                  )}
                </div>

                <Link href={'/rooms/' + current.room.id} className="inline-block text-sm font-medium text-ink-primary underline underline-offset-4 hover:text-brand-text">
                  View full listing
                </Link>

                <div className="grid grid-cols-2 gap-3 border-t border-border-default pt-4">
                  <button
                    type="button"
                    onClick={() => decide(false)}
                    className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-border-default bg-surface text-sm font-semibold text-ink-primary hover:bg-subtle"
                  >
                    <X className="h-4 w-4 text-ink-secondary" />
                    Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(true)}
                    className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary hover:bg-brand-hover"
                  >
                    <Heart className="h-4 w-4" />
                    Save room
                  </button>
                </div>
              </div>
            </article>
          ) : (
            <div className="card-tactile space-y-3 rounded-2xl p-10 text-center">
              <p className="text-base font-semibold text-ink-primary">No more matching rooms</p>
              <p className="text-sm text-ink-secondary">Edit your preferences or undo a decision.</p>
              {!results.length && (
                <button
                  type="button"
                  onClick={() => void runWith(search)}
                  className="inline-flex h-10 items-center rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary hover:bg-brand-hover"
                >
                  Run search again
                </button>
              )}
            </div>
          )}
        </div>
      )}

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
    </section>
  )
}
