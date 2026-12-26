"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowRight, GraduationCap, Home, Loader2, ShieldCheck } from "lucide-react"
import { useAuthStore } from "@/lib/auth-store"
import { allCities } from "@/lib/data"
import { vibeQuestions } from "@shared/india/quiz"
import type { Answers, Question } from "@shared/matching/types"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

const fieldCls =
  "h-11 w-full rounded-xl border border-border-default bg-subtle px-3.5 text-sm text-ink-primary placeholder:text-ink-muted"

function getSafeNextPath(): string {
  if (typeof window === "undefined") return "/profile"
  const raw = new URLSearchParams(window.location.search).get("next")
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw
  return "/profile"
}

export default function RegisterPage() {
  const router = useRouter()
  const { register, sendOtp, isAuthenticated, demoOtp } = useAuthStore()

  const [step, setStep] = useState<"details" | "vibe" | "otp">("details")
  const [userType, setUserType] = useState<"student" | "landlord">("student")
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    city: "Prayagraj",
    college: "",
    course: "",
  })
  const [vibeAnswers, setVibeAnswers] = useState<Answers>({})
  const [otp, setOtp] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const answeredCount = vibeQuestions.filter((q) => Boolean(vibeAnswers[q.key])).length
  const allVibesAnswered = answeredCount === vibeQuestions.length

  useEffect(() => {
    if (isAuthenticated) {
      router.push(getSafeNextPath())
    }
  }, [isAuthenticated, router])

  const setVibe = (key: Question, value: string | number, dealbreaker?: boolean) => {
    setVibeAnswers((prev) => ({
      ...prev,
      [key]: { value, dealbreaker: dealbreaker ?? prev[key]?.dealbreaker ?? false },
    }))
  }

  const handleDetailsNext = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) return setError("Enter your full name.")
    if (formData.phone.length !== 10) return setError("Enter a valid 10-digit phone number.")
    if (userType === "student" && !formData.college.trim()) {
      return setError("Enter your college or institute name.")
    }
    setError("")
    setStep("vibe")
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const missing = vibeQuestions.find((q) => !vibeAnswers[q.key])
    if (missing) {
      return setError(`Please answer all vibe & lifestyle questions (missing: ${missing.title}).`)
    }

    setIsLoading(true)
    setError("")
    const result = await sendOtp(`+91${formData.phone}`)
    if (result.success) setStep("otp")
    else setError(result.error || "Failed to send OTP.")
    setIsLoading(false)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 6) return setError("Enter the complete 6-digit OTP.")

    setIsLoading(true)
    setError("")
    const result = await register({
      name: formData.name,
      phone: `+91${formData.phone}`,
      otp,
      email: formData.email,
      city: formData.city,
      userType,
      college: userType === "student" ? formData.college : undefined,
      course: userType === "student" ? formData.course : undefined,
      answers: vibeAnswers,
    })

    if (result.success) {
      router.push(getSafeNextPath())
    } else {
      setError(result.error || "Registration failed.")
    }
    setIsLoading(false)
  }

  const stepIndex = step === "details" ? 1 : step === "vibe" ? 2 : 3

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
      <div className="space-y-5 lg:col-span-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-teal-soft px-3 py-1 text-xs font-medium text-accent-teal">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Step {stepIndex} of 3</span>
        </div>
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">
          Create your Roomsetu account
        </h1>
        <p className="text-[15px] leading-relaxed text-ink-secondary">
          Your lifestyle vibe is collected once during signup so roommate swipe cards always match
          you automatically — and you can update it anytime in Manage Account.
        </p>

        <div className="space-y-2 pt-2 text-sm">
          {[
            { num: 1, title: "Account details", active: step === "details" },
            { num: 2, title: "Vibe & lifestyle (required)", active: step === "vibe" },
            { num: 3, title: "Verify phone OTP", active: step === "otp" },
          ].map((item) => (
            <div
              key={item.num}
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 ${
                item.active
                  ? "border-brand bg-brand-soft text-brand-text font-semibold"
                  : "border-border-default bg-surface text-ink-secondary"
              }`}
            >
              <span className="grid h-6 w-6 place-items-center rounded-full border border-current text-xs font-bold">
                {item.num}
              </span>
              <span>{item.title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card-tactile rounded-2xl p-6 sm:p-8 lg:col-span-8">
        <div className="mb-5 space-y-1">
          <h2 className="text-xl font-semibold text-ink-primary">
            {step === "details"
              ? "Your details"
              : step === "vibe"
                ? "Your vibe & lifestyle"
                : "Verify your phone"}
          </h2>
          <p className="text-sm text-ink-secondary">
            {step === "details"
              ? "Choose how you'll use Roomsetu."
              : step === "vibe"
                ? `All ${vibeQuestions.length} questions are required (${answeredCount}/${vibeQuestions.length} completed).`
                : `Enter the 6-digit code sent to +91 ${formData.phone}`}
          </p>
        </div>

        {step === "details" ? (
          <form onSubmit={handleDetailsNext} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-border-default bg-subtle p-1">
              {(["student", "landlord"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setUserType(type)}
                  className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-sm font-medium transition-colors ${
                    userType === type
                      ? "bg-surface text-ink-primary shadow-sm"
                      : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {type === "student" ? <GraduationCap className="h-4 w-4" /> : <Home className="h-4 w-4" />}
                  {type === "student" ? "Student" : "Landlord"}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
                Full name
                <input
                  placeholder="Aarav Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={fieldCls}
                />
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
                Phone number
                <div className="flex">
                  <span className="inline-flex h-11 items-center rounded-l-xl border border-r-0 border-border-default bg-canvas px-3 text-sm font-medium text-ink-secondary">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
                    }
                    className="h-11 w-full rounded-r-xl border border-border-default bg-subtle px-3 text-sm font-medium text-ink-primary placeholder:text-ink-muted"
                  />
                </div>
              </label>

              {userType === "student" && (
                <>
                  <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
                    College / Institute
                    <input
                      placeholder="IIIT Allahabad"
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      className={fieldCls}
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
                    Course (optional)
                    <input
                      placeholder="B.Tech CSE"
                      value={formData.course}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      className={fieldCls}
                    />
                  </label>
                </>
              )}

              <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
                Email (optional)
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={fieldCls}
                />
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-ink-primary">
                City
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className={fieldCls}
                >
                  {allCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#DC2626] dark:bg-[#2E1414]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
            >
              <span>Continue to vibe & lifestyle</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="pt-1 text-center text-sm text-ink-secondary">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-ink-primary underline underline-offset-4 hover:text-brand-text">
                Sign in
              </Link>
            </p>
          </form>
        ) : step === "vibe" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full rounded-full bg-brand transition-all duration-200"
                style={{ width: `${(answeredCount / vibeQuestions.length) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {vibeQuestions.map((q) => {
                const current = vibeAnswers[q.key]
                return (
                  <div
                    key={q.key}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      current ? "border-border-strong bg-canvas" : "border-border-default bg-surface"
                    }`}
                  >
                    <p className="text-sm font-semibold text-ink-primary">
                      {q.title} <span className="text-[#DC2626]">*</span>
                    </p>
                    {q.scaleHint && (
                      <p className="mt-0.5 text-xs text-ink-secondary">{q.scaleHint}</p>
                    )}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {q.options.map(([val, label]) => {
                        const selected = current?.value === val
                        return (
                          <button
                            key={String(val)}
                            type="button"
                            onClick={() => setVibe(q.key, val, current?.dealbreaker)}
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                              selected
                                ? "border-brand bg-brand-soft text-brand-text"
                                : "border-border-default bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary"
                            }`}
                          >
                            {q.kind === "scale" ? `${val} · ${label}` : label}
                          </button>
                        )
                      })}
                    </div>
                    <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                      <input
                        type="checkbox"
                        disabled={!current}
                        checked={current?.dealbreaker || false}
                        onChange={(e) => {
                          if (current && (typeof current.value === "string" || typeof current.value === "number")) {
                            setVibe(q.key, current.value, e.target.checked)
                          }
                        }}
                        className="h-3.5 w-3.5 rounded border-border-strong accent-[#84CC16] disabled:opacity-40"
                      />
                      Dealbreaker
                    </label>
                  </div>
                )
              })}
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#DC2626] dark:bg-[#2E1414]">
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("details")
                  setError("")
                }}
                className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary hover:bg-subtle"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="submit"
                disabled={isLoading || !allVibesAnswered}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending OTP…
                  </>
                ) : (
                  <>
                    Send OTP ({answeredCount}/{vibeQuestions.length})
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-3">
              <div className="flex justify-center">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup className="gap-2">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot
                        key={i}
                        index={i}
                        className="h-13 w-11 rounded-xl border border-border-default bg-subtle text-lg font-semibold text-ink-primary"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              {demoOtp && (
                <p className="rounded-xl bg-brand-soft px-3.5 py-2 text-center text-xs font-medium text-ink-primary">
                  Dev demo OTP (expires in 5 min):{" "}
                  <span className="font-bold tracking-widest text-brand-text">{demoOtp}</span>
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-center text-sm text-[#DC2626] dark:bg-[#2E1414]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account…
                </>
              ) : (
                <>
                  Verify & create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("vibe")
                setOtp("")
                setError("")
              }}
              className="h-11 w-full rounded-xl border border-border-default bg-surface text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
            >
              Back to vibe answers
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
