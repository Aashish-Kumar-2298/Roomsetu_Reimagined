'use client'
import { findVibeOptionValue, vibeQuestions } from '@shared/india/quiz'
import type { Answers, Question } from '@shared/matching/types'

export function VibeFields({ answers, onChange }: { answers: Answers; onChange: (answers: Answers) => void }) {
  function set(key: Question, value: string | number | undefined, dealbreaker = false) {
    const next = { ...answers }
    if (value === undefined) delete next[key]
    else next[key] = { value, dealbreaker }
    onChange(next)
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {vibeQuestions.map(q => (
        <div key={q.key} className="rounded-xl border border-border-default bg-canvas p-3.5">
          <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
            <span>{q.title}</span>
            {q.scaleHint && (
              <span className="block text-xs font-normal text-ink-secondary">{q.scaleHint}</span>
            )}
            <select
              className="h-10 w-full rounded-[10px] border border-border-default bg-surface px-3 text-sm text-ink-primary"
              value={answers[q.key]?.value === undefined ? '' : String(answers[q.key]?.value)}
              onChange={e => set(q.key, findVibeOptionValue(q.key, e.target.value), answers[q.key]?.dealbreaker)}
            >
              <option value="">Skip</option>
              {q.options.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-secondary">
            <input
              type="checkbox"
              disabled={!answers[q.key]}
              checked={answers[q.key]?.dealbreaker || false}
              onChange={e => {
                const value = answers[q.key]?.value
                if (typeof value === 'string' || typeof value === 'number') set(q.key, value, e.target.checked)
              }}
              className="h-3.5 w-3.5 rounded border-border-strong accent-[#84CC16] disabled:opacity-40"
            />
            Mark as dealbreaker
          </label>
        </div>
      ))}
    </div>
  )
}
