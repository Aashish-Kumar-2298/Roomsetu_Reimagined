'use client'
import { useRef, useState, type PointerEvent } from 'react'
import { Heart, MapPin, RotateCcw, X } from 'lucide-react'
import type { Roommate } from '@shared/india/types'
import { formatVibeAnswers } from '@shared/india/quiz'
import type { MatchScore } from '@shared/matching/score'

type Entry = { profile: Roommate; result: Extract<MatchScore, { eligible: true }> }
type Decision = 'save' | 'pass'

export function FlatmateDeck({ entries, onEdit }: { entries: Entry[]; onEdit: () => void }) {
  const [decisions, setDecisions] = useState<Decision[]>([])
  const [savedOnly, setSavedOnly] = useState(false)
  const [offset, setOffset] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const current = entries[decisions.length]
  const saved = entries.filter((_, i) => decisions[i] === 'save')

  function decide(value: Decision) {
    setDecisions(previous => (previous.length < entries.length ? [...previous, value] : previous))
  }

  function down(e: PointerEvent<HTMLElement>) {
    if (!e.isPrimary || e.button !== 0) return
    start.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function move(e: PointerEvent<HTMLElement>) {
    if (start.current) setOffset(e.clientX - start.current.x)
  }

  function finish(e: PointerEvent<HTMLElement>, cancel = false) {
    if (!start.current) return
    const dx = e.clientX - start.current.x
    const dy = e.clientY - start.current.y
    start.current = null
    setOffset(0)
    if (!cancel && Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy)) decide(dx > 0 ? 'save' : 'pass')
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink-primary">Compatible flatmates</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSavedOnly(!savedOnly)}
            className={`h-9 rounded-full border px-3.5 text-xs font-medium transition-colors ${
              savedOnly
                ? 'border-brand bg-brand-soft text-brand-text'
                : 'border-border-default bg-surface text-ink-primary hover:bg-subtle'
            }`}
          >
            {savedOnly ? 'Back to deck' : `Saved (${saved.length})`}
          </button>
          {!savedOnly && (
            <button
              type="button"
              disabled={!decisions.length}
              onClick={() => setDecisions(v => v.slice(0, -1))}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-border-default bg-surface px-3.5 text-xs font-medium text-ink-secondary hover:bg-subtle disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            className="h-9 rounded-full border border-border-default bg-surface px-3.5 text-xs font-medium text-ink-primary hover:bg-subtle"
          >
            Edit filters
          </button>
        </div>
      </div>

      {savedOnly ? (
        <div className="space-y-3">
          {!saved.length && (
            <p className="card-tactile rounded-2xl p-8 text-center text-sm text-ink-secondary">
              No saved profiles in this search yet.
            </p>
          )}
          {saved.map(({ profile }) => (
            <article key={profile.id} className="card-tactile rounded-2xl p-4">
              <h3 className="text-base font-semibold text-ink-primary">
                {profile.name}, {profile.age}
              </h3>
              <p className="mt-0.5 text-sm text-ink-secondary">
                {profile.area}, {profile.city}
              </p>
            </article>
          ))}
        </div>
      ) : current ? (
        <>
          <p className="text-xs font-medium text-ink-secondary">
            Profile {decisions.length + 1} of {entries.length} · Swipe right to save
          </p>
          <article
            className="card-tactile touch-pan-y select-none overflow-hidden rounded-2xl"
            style={{
              transform: `translateX(${offset}px) rotate(${offset / 40}deg)`,
              transition: start.current ? 'none' : 'transform 160ms ease-out',
            }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={e => finish(e)}
            onPointerCancel={e => finish(e, true)}
          >
            <div className="relative flex h-36 items-center justify-center border-b border-border-default bg-subtle">
              <span className="grid h-18 w-18 place-items-center rounded-full border border-border-default bg-surface text-2xl font-bold text-ink-primary shadow-sm">
                {current.profile.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="absolute left-3 top-3 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-text">
                {current.result.score === null ? 'Unscored' : `${current.result.score}% match`}
              </span>
              {current.profile.demo && (
                <span className="absolute right-3 top-3 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary">
                  Sample
                </span>
              )}
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-ink-primary">
                    {current.profile.name}, {current.profile.age}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-secondary">
                    <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                    {current.profile.area}, {current.profile.city}
                  </p>
                </div>
                <p className="text-sm font-bold text-ink-primary">
                  ₹{current.profile.minRent.toLocaleString('en-IN')}–₹{current.profile.maxRent.toLocaleString('en-IN')}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">{current.profile.bio}</p>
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
              {formatVibeAnswers(current.profile.answers).length > 0 && (
                <div className="space-y-2 border-t border-border-default pt-3">
                  <p className="text-xs font-semibold text-ink-secondary">Vibe & lifestyle</p>
                  <div className="flex flex-wrap gap-1.5">
                    {formatVibeAnswers(current.profile.answers).map(item => (
                      <span
                        key={item.key}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.dealbreaker
                            ? 'bg-brand-soft text-brand-text'
                            : 'bg-subtle text-ink-secondary'
                        }`}
                      >
                        {`${item.label}: ${item.value}${item.dealbreaker ? ' • Must' : ''}`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => decide('pass')}
              className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-border-default bg-surface text-sm font-semibold text-ink-primary hover:bg-subtle"
            >
              <X className="h-4 w-4 text-ink-secondary" />
              Pass
            </button>
            <button
              type="button"
              onClick={() => decide('save')}
              className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary hover:bg-brand-hover"
            >
              <Heart className="h-4 w-4" />
              Save
            </button>
          </div>
        </>
      ) : (
        <p className="card-tactile rounded-2xl p-8 text-center text-sm text-ink-secondary">
          {entries.length ? 'You have reviewed every profile in this search.' : 'No profiles match these preferences yet.'}
        </p>
      )}
    </section>
  )
}
