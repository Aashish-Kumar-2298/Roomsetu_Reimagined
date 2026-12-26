'use client'
import { useState, type FormEvent } from 'react'

export function FlagForm({ id }: { id: string }) {
  const [reason, setReason] = useState('')
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setIsError(false)
    try {
      const res = await fetch(`/api/rooms/${id}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })
      if (res.status === 401) {
        setIsError(true)
        setStatus('Please sign in to report a listing.')
        return
      }
      if (!res.ok) throw new Error()
      setReason('')
      setStatus('Report saved for review.')
    } catch {
      setIsError(true)
      setStatus('Could not save the report. Try again.')
    }
  }

  return (
    <details className="rounded-2xl border border-border-default bg-surface p-4">
      <summary className="cursor-pointer text-sm font-semibold text-ink-primary">
        Report this listing
      </summary>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <textarea
          required
          minLength={3}
          maxLength={500}
          rows={3}
          value={reason}
          onChange={e => setReason(e.target.value)}
          className="w-full rounded-xl border border-border-default bg-subtle p-3 text-sm text-ink-primary placeholder:text-ink-muted"
          placeholder="Describe what looks inaccurate or suspicious…"
        />
        <button
          type="submit"
          className="h-10 rounded-[10px] border border-border-default bg-ink-primary px-4 text-sm font-semibold text-surface transition-opacity hover:opacity-90 dark:text-canvas"
        >
          Submit report
        </button>
        {status && (
          <p role="status" className={`text-sm font-medium ${isError ? 'text-[#DC2626]' : 'text-accent-teal'}`}>
            {status}
          </p>
        )}
      </form>
    </details>
  )
}
