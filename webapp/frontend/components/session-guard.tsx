"use client"

import { useEffect, useState } from "react"
import { SESSION_WARNING_WINDOW_MS, useAuthStore } from "@/lib/auth-store"

export function SessionGuard() {
  const {
    isAuthenticated,
    expiresAt,
    checkSession,
    refreshSession,
    touchActivity,
    hydrateFromServerSession,
    logout,
  } = useAuthStore()
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      void hydrateFromServerSession()
    }
  }, [isAuthenticated, hydrateFromServerSession])

  useEffect(() => {
    if (!isAuthenticated) {
      setSecondsLeft(null)
      return
    }

    const onActivity = () => touchActivity()
    window.addEventListener("pointerdown", onActivity, { passive: true })
    window.addEventListener("keydown", onActivity, { passive: true })

    const interval = window.setInterval(() => {
      const valid = checkSession()
      if (!valid || !expiresAt) {
        setSecondsLeft(null)
        return
      }
      const remaining = expiresAt - Date.now()
      if (remaining <= SESSION_WARNING_WINDOW_MS && remaining > 0) {
        setSecondsLeft(Math.ceil(remaining / 1000))
      } else {
        setSecondsLeft(null)
      }
    }, 15_000)

    checkSession()

    return () => {
      window.removeEventListener("pointerdown", onActivity)
      window.removeEventListener("keydown", onActivity)
      window.clearInterval(interval)
    }
  }, [isAuthenticated, expiresAt, checkSession, touchActivity])

  if (!isAuthenticated || secondsLeft === null) return null

  return (
    <div
      role="alert"
      className="fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-border-default bg-surface p-4 shadow-lg"
    >
      <div className="flex-1 text-sm">
        <p className="font-semibold text-ink-primary">Session expiring soon</p>
        <p className="text-xs text-ink-secondary">
          You will be signed out in {Math.ceil(secondsLeft / 60)} min.
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => void refreshSession()}
          className="h-9 rounded-[10px] bg-brand px-3 text-xs font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
        >
          Extend
        </button>
        <button
          type="button"
          onClick={logout}
          className="h-9 rounded-[10px] border border-border-default bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
