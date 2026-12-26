"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, GraduationCap, Home, Loader2, ShieldCheck } from "lucide-react"
import { useAuthStore } from "@/lib/auth-store"
import { mockUsers } from "@/lib/data"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

function getSafeNextPath(): string {
  if (typeof window === "undefined") return "/profile"
  const raw = new URLSearchParams(window.location.search).get("next")
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw
  return "/profile"
}

export default function LoginPage() {
  const router = useRouter()
  const { login, sendOtp, isAuthenticated, demoOtp } = useAuthStore()

  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [roleTab, setRoleTab] = useState<"student" | "landlord">("student")

  const shownUsers = mockUsers.filter((u) => u.userType === roleTab)

  useEffect(() => {
    if (isAuthenticated) {
      router.push(getSafeNextPath())
    }
  }, [isAuthenticated, router])

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.length !== 10) {
      setError("Enter a valid 10-digit Indian phone number.")
      return
    }
    setIsLoading(true)
    setError("")
    const result = await sendOtp(`+91${phone}`)
    if (result.success) {
      setStep("otp")
    } else {
      setError(result.error || "Could not send OTP.")
    }
    setIsLoading(false)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 6) {
      setError("Enter the complete 6-digit OTP.")
      return
    }
    setIsLoading(true)
    setError("")
    const result = await login(`+91${phone}`, otp, rememberMe)
    if (result.success) {
      router.push(getSafeNextPath())
    } else {
      setError(result.error || "Invalid or expired OTP.")
    }
    setIsLoading(false)
  }

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
      {/* Left: Calm Context + Demo Accounts */}
      <div className="space-y-6 lg:col-span-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-teal-soft px-3 py-1 text-xs font-medium text-accent-teal">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>OTP sign-in · Rate limited · Encrypted session</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">
            Welcome back to Roomsetu
          </h1>
          <p className="text-[15px] leading-relaxed text-ink-secondary">
            Sign in with your phone number to browse verified rooms, rank vibe matches, and manage
            your listings.
          </p>
        </div>

        <div className="card-tactile rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Demo accounts</h2>
              <p className="text-xs text-ink-secondary">Click any account to fill its phone number.</p>
            </div>
            <div className="inline-flex rounded-full border border-border-default bg-subtle p-1">
              {(["student", "landlord"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRoleTab(tab)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    roleTab === tab
                      ? "bg-surface text-ink-primary shadow-sm"
                      : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {tab === "student" ? <GraduationCap className="h-3.5 w-3.5" /> : <Home className="h-3.5 w-3.5" />}
                  {tab === "student" ? "Students" : "Landlords"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {shownUsers.map((u) => (
              <button
                key={u.phone}
                type="button"
                onClick={() => {
                  setPhone(u.phone.replace("+91", ""))
                  setStep("phone")
                  setError("")
                }}
                className="flex w-full items-center justify-between rounded-xl border border-border-default bg-canvas px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-border-strong hover:bg-subtle"
              >
                <div>
                  <p className="text-sm font-medium text-ink-primary">{u.name}</p>
                  <p className="text-xs text-ink-secondary">
                    {u.phone} · {u.college || u.city}
                  </p>
                </div>
                <span className="text-xs font-medium text-ink-secondary">Use</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Auth Card */}
      <div className="card-tactile rounded-2xl p-6 sm:p-8 lg:col-span-6">
        <div className="mb-6 space-y-1">
          <h2 className="text-xl font-semibold tracking-[-0.01em] text-ink-primary">
            {step === "phone" ? "Sign in" : "Verify your number"}
          </h2>
          <p className="text-sm text-ink-secondary">
            {step === "phone"
              ? "We will generate a one-time 6-digit code."
              : `Enter the 6-digit code sent to +91 ${phone}`}
          </p>
        </div>

        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="phone" className="block text-sm font-medium text-ink-primary">
                Phone number
              </label>
              <div className="flex">
                <span className="inline-flex h-12 items-center rounded-l-xl border border-r-0 border-border-default bg-subtle px-3.5 text-sm font-medium text-ink-secondary">
                  +91
                </span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  className="h-12 w-full rounded-r-xl border border-border-default bg-subtle px-3.5 text-base font-medium tracking-wide text-ink-primary placeholder:text-ink-muted"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-secondary">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-[#84CC16]"
              />
              <span>Keep me signed in for 30 days</span>
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#DC2626] dark:bg-[#2E1414]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors duration-150 hover:bg-brand-hover disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending OTP…
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="pt-2 text-center text-sm text-ink-secondary">
              New to Roomsetu?{" "}
              <Link href="/register" className="font-semibold text-ink-primary underline underline-offset-4 hover:text-brand-text">
                Create an account
              </Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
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
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-brand-on-primary transition-colors duration-150 hover:bg-brand-hover disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying…
                </>
              ) : (
                <>
                  Verify & sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("phone")
                setOtp("")
                setError("")
              }}
              className="h-11 w-full rounded-xl border border-border-default bg-surface text-sm font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
            >
              Change phone number
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
