"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, LogOut, ShieldCheck } from "lucide-react"
import { useAuthStore } from "@/lib/auth-store"
import { allCities } from "@/lib/data"
import { formatVibeAnswers, vibeQuestions } from "@shared/india/quiz"
import type { Answers } from "@shared/matching/types"
import { VibeFields } from "@/components/india/vibe-fields"

const fieldCls =
  "h-11 w-full rounded-xl border border-border-default bg-subtle px-3.5 text-sm text-ink-primary placeholder:text-ink-muted"

export default function ManageAccountPage() {
  const router = useRouter()
  const {
    user,
    isAuthenticated,
    expiresAt,
    refreshSession,
    logout,
    updateProfile,
    updateVibeAnswers,
  } = useAuthStore()

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    city: "Prayagraj",
    college: "",
    course: "",
  })
  const [profileStatus, setProfileStatus] = useState("")

  const [vibeDraft, setVibeDraft] = useState<Answers>({})
  const [vibeSaving, setVibeSaving] = useState(false)
  const [vibeStatus, setVibeStatus] = useState("")
  const [vibeError, setVibeError] = useState("")

  const [sessionStatus, setSessionStatus] = useState("")

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login?next=%2Faccount")
      return
    }
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        city: user.city || "Prayagraj",
        college: user.college || "",
        course: user.course || "",
      })
      setVibeDraft({ ...(user.answers || {}) })
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-secondary" />
      </div>
    )
  }

  const savedTraits = formatVibeAnswers(user.answers || {})

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!profileForm.name.trim()) return
    updateProfile({
      name: profileForm.name.trim(),
      email: profileForm.email.trim() || undefined,
      city: profileForm.city,
      college: user.userType === "student" ? profileForm.college.trim() : undefined,
      course: user.userType === "student" ? profileForm.course.trim() : undefined,
    })
    setProfileStatus("Profile details updated.")
  }

  const handleVibeSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const missing = vibeQuestions.find((q) => !vibeDraft[q.key])
    if (missing) {
      setVibeError(`All 10 vibe questions are required (missing: ${missing.title}).`)
      return
    }
    setVibeSaving(true)
    setVibeError("")
    setVibeStatus("")
    const res = await updateVibeAnswers(vibeDraft)
    setVibeSaving(false)
    if (res.success) {
      setVibeStatus("Vibe preferences updated. Roommate matches will recalculate.")
    } else {
      setVibeError(res.error || "Could not save vibe preferences.")
    }
  }

  const handleExtendSession = async () => {
    const ok = await refreshSession()
    setSessionStatus(ok ? "Session extended." : "Could not extend session — please sign in again.")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to profile
          </Link>
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">
            Manage account
          </h1>
          <p className="text-sm text-ink-secondary">
            Update your profile, lifestyle vibe preferences, and session security.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout()
            router.push("/")
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2] dark:hover:bg-[#2E1414]"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>

      {/* Section 1: Account Profile Details */}
      <form onSubmit={handleProfileSave} className="card-tactile space-y-4 rounded-2xl p-6">
        <div className="border-b border-border-default pb-3">
          <h2 className="text-lg font-semibold text-ink-primary">Profile details</h2>
          <p className="text-xs text-ink-secondary">
            Phone: {user.phone || "Protected"} · Account type: {user.userType}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium text-ink-primary">
            Full name
            <input
              required
              className={fieldCls}
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-ink-primary">
            Email (optional)
            <input
              type="email"
              className={fieldCls}
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            />
          </label>
          {user.userType === "student" && (
            <>
              <label className="space-y-1.5 text-sm font-medium text-ink-primary">
                College / Institute
                <input
                  className={fieldCls}
                  value={profileForm.college}
                  onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                />
              </label>
              <label className="space-y-1.5 text-sm font-medium text-ink-primary">
                Course
                <input
                  className={fieldCls}
                  value={profileForm.course}
                  onChange={(e) => setProfileForm({ ...profileForm, course: e.target.value })}
                />
              </label>
            </>
          )}
          <label className="space-y-1.5 text-sm font-medium text-ink-primary sm:col-span-2">
            City
            <select
              className={fieldCls}
              value={profileForm.city}
              onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
            >
              {allCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="h-10 rounded-[10px] bg-ink-primary px-4 text-sm font-semibold text-surface transition-opacity hover:opacity-90 dark:text-canvas"
          >
            Save profile
          </button>
          {profileStatus && (
            <span role="status" className="text-sm font-medium text-accent-teal">
              {profileStatus}
            </span>
          )}
        </div>
      </form>

      {/* Section 2: Vibe & Lifestyle Editor (pre-filled, never resets!) */}
      <form onSubmit={handleVibeSave} className="card-tactile space-y-4 rounded-2xl p-6">
        <div className="border-b border-border-default pb-3">
          <h2 className="text-lg font-semibold text-ink-primary">Vibe & lifestyle</h2>
          <p className="text-xs text-ink-secondary">
            Your existing answers are pre-filled. Updates are saved to your account and automatically re-rank roommate swipe cards.
          </p>
        </div>

        {savedTraits.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {savedTraits.map((trait) => (
              <span
                key={trait.key}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  trait.dealbreaker
                    ? "bg-brand-soft text-brand-text"
                    : "bg-subtle text-ink-secondary"
                }`}
              >
                {`${trait.label}: ${trait.value}${trait.dealbreaker ? " • Must" : ""}`}
              </span>
            ))}
          </div>
        )}

        <VibeFields answers={vibeDraft} onChange={setVibeDraft} />

        {vibeError && (
          <p role="alert" className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#DC2626] dark:bg-[#2E1414]">
            {vibeError}
          </p>
        )}
        {vibeStatus && (
          <p role="status" className="rounded-xl bg-accent-teal-soft px-3.5 py-2.5 text-sm font-medium text-accent-teal">
            {vibeStatus}
          </p>
        )}

        <button
          type="submit"
          disabled={vibeSaving}
          className="h-11 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover disabled:opacity-60"
        >
          {vibeSaving ? "Saving…" : "Save vibe preferences"}
        </button>
      </form>

      {/* Section 3: Session & Security */}
      <div className="card-tactile space-y-4 rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-teal-soft text-accent-teal">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink-primary">Session & security</h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {expiresAt
                ? `Active session expires ${new Date(expiresAt).toLocaleString("en-IN")}.`
                : "Your session is protected with an HttpOnly signed cookie."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleExtendSession()}
            className="h-10 rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:bg-subtle"
          >
            Extend session
          </button>
          {sessionStatus && (
            <span role="status" className="text-xs font-medium text-ink-secondary">
              {sessionStatus}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
