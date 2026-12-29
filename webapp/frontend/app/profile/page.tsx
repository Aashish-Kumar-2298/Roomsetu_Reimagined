"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Calendar,
  Edit2,
  Eye,
  GraduationCap,
  Home,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Settings,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Users,
} from "lucide-react"
import { useAuthStore } from "@/lib/auth-store"
import { hashPhoneNumber } from "@/lib/secure-storage"
import { getSafeImageUrl } from "@shared/security/url"
import { formatVibeAnswers } from "@shared/india/quiz"
import { useListingsStore } from "@/lib/listings-store"
import type { Listing } from "@/lib/data"
import { Footer } from "@/components/footer"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function ProfilePage() {
  const router = useRouter()
  const { user, isAuthenticated, logout } = useAuthStore()
  const listings = useListingsStore((state) => state.listings)
  const toggleAvailability = useListingsStore((state) => state.toggleAvailability)
  const deleteListing = useListingsStore((state) => state.deleteListing)

  const vibeTraits = useMemo(() => formatVibeAnswers(user?.answers || {}), [user?.answers])

  // Match landlord ownership via ownerId or SHA-256 phoneHash (never plaintext user.phone).
  const [ownedPhoneIds, setOwnedPhoneIds] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    if (!user?.phoneHash || user.userType === "student") {
      setOwnedPhoneIds(new Set())
      return
    }
    let active = true
    void Promise.all(
      listings.map(async (l) => {
        if (!l.ownerPhone) return null
        const h = await hashPhoneNumber(l.ownerPhone)
        return h === user.phoneHash ? l.id : null
      }),
    ).then((matches) => {
      if (active) setOwnedPhoneIds(new Set(matches.filter((id): id is string => Boolean(id))))
    })
    return () => {
      active = false
    }
  }, [listings, user?.phoneHash, user?.userType])

  const myListings = useMemo(() => {
    if (user?.userType === "student") return []
    return listings.filter(
      (l) => l.ownerId === user?.id || l.ownerPhone === user?.phone || ownedPhoneIds.has(l.id),
    )
  }, [listings, user?.id, user?.phone, user?.userType, ownedPhoneIds])

  const recommendedListings = useMemo(() => {
    if (user?.userType !== "student") return []
    return listings
      .filter((l) => l.city === user.city && l.status === "approved" && l.isAvailable)
      .slice(0, 4)
  }, [listings, user?.city, user?.userType])

  const totalViews = useMemo(
    () => myListings.reduce((sum, l) => sum + (l.views || 0), 0),
    [myListings],
  )

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login?next=%2Fprofile")
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-canvas">
        <Loader2 className="h-6 w-6 animate-spin text-ink-secondary" />
      </div>
    )
  }

  const isStudent = user.userType === "student"
  const initials = (user.name || "R")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:py-12">
        {/* Top Row: Identity Card + Stats */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="card-tactile rounded-2xl p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-border-default bg-subtle text-xl font-bold text-ink-primary">
                  {initials}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-[-0.02em] text-ink-primary">
                      {user.name}
                    </h1>
                    {isStudent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-2.5 py-0.5 text-xs font-medium text-accent-teal">
                        <GraduationCap className="h-3 w-3" />
                        Student
                      </span>
                    ) : user.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-2.5 py-0.5 text-xs font-medium text-accent-teal">
                        <BadgeCheck className="h-3 w-3" />
                        Verified landlord
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                        <Home className="h-3 w-3" />
                        Landlord
                      </span>
                    )}
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-ink-secondary">
                    <Phone className="h-3.5 w-3.5 text-ink-muted" />
                    {user.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors duration-150 hover:bg-brand-hover"
                >
                  <Settings className="h-4 w-4" />
                  <span>Manage account</span>
                </Link>
                <button
                  type="button"
                  aria-label="Sign out"
                  onClick={() => {
                    logout()
                    router.push("/")
                  }}
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-border-default bg-surface text-ink-secondary transition-colors hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#2E1414]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border-default pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-center gap-2 text-ink-secondary">
                <MapPin className="h-4 w-4 shrink-0 text-ink-muted" />
                <span className="truncate">{user.city}</span>
              </div>
              {user.email && (
                <div className="flex items-center gap-2 text-ink-secondary">
                  <Mail className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="truncate">{user.email}</span>
                </div>
              )}
              {isStudent && user.college && (
                <div className="flex items-center gap-2 text-ink-secondary">
                  <Building2 className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="truncate">{user.college}</span>
                </div>
              )}
              {isStudent && user.course && (
                <div className="flex items-center gap-2 text-ink-secondary">
                  <BookOpen className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="truncate">{user.course}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-ink-secondary">
                <Calendar className="h-4 w-4 shrink-0 text-ink-muted" />
                <span>
                  Joined{" "}
                  {new Date(user.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </section>

          {/* Compact Stats Column */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1">
            {isStudent ? (
              <>
                <div className="card-tactile flex items-center justify-between rounded-2xl p-5">
                  <div>
                    <p className="text-xs font-medium text-ink-secondary">Rooms in {user.city}</p>
                    <p className="mt-1 text-3xl font-bold tracking-[-0.02em] text-ink-primary">
                      {recommendedListings.length}
                    </p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                    <Search className="h-5 w-5" />
                  </span>
                </div>
                <div className="card-tactile flex items-center justify-between rounded-2xl p-5">
                  <div>
                    <p className="text-xs font-medium text-ink-secondary">Vibe traits set</p>
                    <p className="mt-1 text-3xl font-bold tracking-[-0.02em] text-ink-primary">
                      {vibeTraits.length}
                      <span className="text-base font-medium text-ink-muted">/10</span>
                    </p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                    <Users className="h-5 w-5" />
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="card-tactile flex items-center justify-between rounded-2xl p-5">
                  <div>
                    <p className="text-xs font-medium text-ink-secondary">Active properties</p>
                    <p className="mt-1 text-3xl font-bold tracking-[-0.02em] text-ink-primary">
                      {myListings.length}
                    </p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                    <Home className="h-5 w-5" />
                  </span>
                </div>
                <div className="card-tactile flex items-center justify-between rounded-2xl p-5">
                  <div>
                    <p className="text-xs font-medium text-ink-secondary">Total listing views</p>
                    <p className="mt-1 text-3xl font-bold tracking-[-0.02em] text-ink-primary">
                      {totalViews.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                    <Eye className="h-5 w-5" />
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Quick Navigation Bar */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            href="/rooms"
            className="card-tactile card-tactile-interactive flex items-center justify-between rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                <Search className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Rooms</p>
                <p className="text-xs text-ink-secondary">Filter & view all details</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted" />
          </Link>

          <Link
            href="/roommates"
            className="card-tactile card-tactile-interactive flex items-center justify-between rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Roommates</p>
                <p className="text-xs text-ink-secondary">Swipe compatible people</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted" />
          </Link>

          <Link
            href="/account"
            className="card-tactile card-tactile-interactive flex items-center justify-between rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border-default bg-subtle text-ink-primary">
                <Settings className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-primary">Manage account</p>
                <p className="text-xs text-ink-secondary">Edit profile & vibe traits</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted" />
          </Link>
        </div>

        {/* Vibe & Lifestyle Overview (editing lives on /account) */}
        <section className="card-tactile rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default pb-4">
            <div>
              <h2 className="text-lg font-semibold text-ink-primary">Vibe & lifestyle</h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Used automatically to rank your swipeable roommate cards.
              </p>
            </div>
            <Link
              href="/account"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-3.5 text-xs font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit in Manage Account
            </Link>
          </div>

          <div className="pt-4">
            {vibeTraits.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {vibeTraits.map((trait) => (
                  <span
                    key={trait.key}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      trait.dealbreaker
                        ? "bg-brand-soft text-brand-text"
                        : "bg-subtle text-ink-secondary"
                    }`}
                  >
                    {`${trait.label}: ${trait.value}${trait.dealbreaker ? " • Must" : ""}`}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border-strong bg-canvas p-4">
                <p className="text-sm text-ink-secondary">
                  No vibe answers saved yet. Add them in Manage Account to unlock ranked roommate matches.
                </p>
                <Link
                  href="/account"
                  className="inline-flex h-9 items-center rounded-[10px] bg-brand px-3.5 text-xs font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
                >
                  Set vibe now
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Role-Specific Dashboard Content */}
        {isStudent ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold tracking-[-0.02em] text-ink-primary">
                  Rooms near you
                </h2>
                <p className="text-sm text-ink-secondary">
                  Approved listings available in {user.city}.
                </p>
              </div>
              <Link
                href="/rooms"
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
              >
                Browse all rooms
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recommendedListings.length === 0 ? (
              <div className="card-tactile rounded-2xl p-10 text-center">
                <p className="text-base font-semibold text-ink-primary">
                  No listings in {user.city} yet
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Explore available rooms across other Indian cities.
                </p>
                <Link
                  href="/rooms"
                  className="mt-4 inline-flex h-10 items-center rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
                >
                  Browse all cities
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {recommendedListings.map((listing) => (
                  <StudentListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold tracking-[-0.02em] text-ink-primary">
                  My properties
                </h2>
                <p className="text-sm text-ink-secondary">
                  Manage availability, edit details, or publish a new vacancy.
                </p>
              </div>
              <Link
                href="/add-listing"
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
              >
                <Plus className="h-4 w-4" />
                Add property
              </Link>
            </div>

            {myListings.length === 0 ? (
              <div className="card-tactile rounded-2xl p-10 text-center">
                <p className="text-base font-semibold text-ink-primary">No properties listed yet</p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Publish your first room, PG, or shared flat to reach students and professionals.
                </p>
                <Link
                  href="/add-listing"
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
                >
                  <Plus className="h-4 w-4" />
                  List your property
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myListings.map((listing) => (
                  <ListingManagementCard
                    key={listing.id}
                    listing={listing}
                    onToggleAvailability={() => toggleAvailability(listing.id)}
                    onDelete={() => deleteListing(listing.id)}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <Footer />
    </div>
  )
}

function StudentListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/listing/${listing.id}`} className="group block">
      <article className="card-tactile card-tactile-interactive flex overflow-hidden rounded-2xl">
        <div className="relative h-28 w-32 shrink-0 bg-subtle sm:w-36">
          <Image
            src={getSafeImageUrl(
              listing.imageUrls[0],
              "/placeholder.svg?height=200&width=200&query=room",
            )}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {listing.isVerified && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-accent-teal-soft px-2 py-0.5 text-[10px] font-medium text-accent-teal shadow-sm">
              <BadgeCheck className="h-2.5 w-2.5" />
              Verified
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
          <div>
            <h3 className="truncate text-sm font-semibold text-ink-primary">{listing.title}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-secondary">
              <MapPin className="h-3 w-3 shrink-0 text-ink-muted" />
              <span className="truncate">{listing.area}</span>
            </p>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-ink-primary">
              ₹{listing.rent.toLocaleString("en-IN")}
              <span className="text-xs font-normal text-ink-secondary">/mo</span>
            </p>
            <div className="flex gap-1">
              <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium uppercase text-ink-secondary">
                {listing.type}
              </span>
              <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium capitalize text-ink-secondary">
                {listing.forGender === "any" ? "Co-ed" : listing.forGender}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}

function ListingManagementCard({
  listing,
  onToggleAvailability,
  onDelete,
}: {
  listing: Listing
  onToggleAvailability: () => void
  onDelete: () => void
}) {
  const statusStyles: Record<Listing["status"], string> = {
    approved: "bg-[#F0FDF4] text-[#16A34A] dark:bg-[#0F2A1A] dark:text-[#22C55E]",
    pending: "bg-[#FFFBEB] text-[#D97706] dark:bg-[#2B210C] dark:text-[#F59E0B]",
    hidden: "bg-subtle text-ink-secondary",
  }

  return (
    <article className="card-tactile flex flex-col overflow-hidden rounded-2xl sm:flex-row">
      <div className="relative h-44 w-full shrink-0 bg-subtle sm:h-auto sm:w-52">
        <Image
          src={getSafeImageUrl(
            listing.imageUrls[0],
            "/placeholder.svg?height=200&width=200&query=room",
          )}
          alt={listing.title}
          fill
          className="object-cover"
        />
        {!listing.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0A101D]/65">
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink-primary">
              Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-ink-primary">{listing.title}</h3>
              {listing.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-2 py-0.5 text-[11px] font-medium text-accent-teal">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </span>
              )}
            </div>
            <p className="flex items-center gap-1 text-sm text-ink-secondary">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              {listing.area}, {listing.city}
            </p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[listing.status]}`}>
            {listing.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-secondary">
          <span className="font-bold text-ink-primary">
            ₹{listing.rent.toLocaleString("en-IN")}
            <span className="font-normal text-ink-secondary">/mo</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-ink-muted" />
            {listing.views || 0} views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-ink-muted" />
            {new Date(listing.createdAt).toLocaleDateString("en-IN")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border-default pt-4">
          <button
            type="button"
            onClick={onToggleAvailability}
            className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs font-semibold transition-colors ${
              listing.isAvailable
                ? "border-brand bg-brand-soft text-brand-text"
                : "border-border-default bg-surface text-ink-secondary hover:bg-subtle"
            }`}
          >
            {listing.isAvailable ? (
              <>
                <ToggleRight className="h-4 w-4" />
                Available
              </>
            ) : (
              <>
                <ToggleLeft className="h-4 w-4" />
                Paused
              </>
            )}
          </button>

          <Link
            href={`/listing/${listing.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-3 text-xs font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
          >
            <Eye className="h-3.5 w-3.5 text-ink-secondary" />
            View
          </Link>

          <Link
            href={`/edit-listing/${listing.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-3 text-xs font-medium text-ink-primary transition-colors hover:border-border-strong hover:bg-subtle"
          >
            <Edit2 className="h-3.5 w-3.5 text-ink-secondary" />
            Edit
          </Link>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-3 text-xs font-medium text-[#DC2626] transition-colors hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] dark:hover:bg-[#2E1414]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-2xl border border-border-default bg-surface">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-ink-primary">Delete this property?</AlertDialogTitle>
                <AlertDialogDescription className="text-ink-secondary">
                  This action cannot be undone. This will permanently delete your property listing.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-[10px] border-border-default bg-surface text-ink-primary hover:bg-subtle">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={onDelete}
                  className="rounded-[10px] bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </article>
  )
}
