"use client"

import Link from "next/link"
import Image from "next/image"
import { BadgeCheck, MapPin, Users } from "lucide-react"
import type { Listing } from "@/lib/data"
import { getSafeImageUrl } from "@shared/security/url"

interface ListingCardProps {
  listing: Listing
}

const typeLabels: Record<Listing["type"], string> = {
  pg: "PG",
  flat: "Flat",
  hostel: "Hostel",
  room: "Room",
}

export function ListingCard({ listing }: ListingCardProps) {
  const safeImage = getSafeImageUrl(
    listing.imageUrls?.[0],
    "/placeholder.svg?height=300&width=400&query=modern student room interior",
  )

  return (
    <Link href={`/listing/${listing.id}`} className="group block h-full">
      <article className="card-tactile card-tactile-interactive flex h-full flex-col overflow-hidden rounded-2xl">
        <div className="relative aspect-[16/10] overflow-hidden bg-subtle">
          <Image
            src={safeImage}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-primary shadow-sm">
              {typeLabels[listing.type]}
            </span>
            <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-ink-secondary shadow-sm">
              {listing.forGender === "boys" ? "Boys" : listing.forGender === "girls" ? "Girls" : "Any"}
            </span>
            {listing.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal-soft px-2.5 py-1 text-[11px] font-medium text-accent-teal shadow-sm">
                <BadgeCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-ink-primary">{listing.title}</h3>
              <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-secondary">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                <span className="truncate">
                  {listing.area}, {listing.city}
                </span>
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-base font-bold text-ink-primary">
                ₹{listing.rent.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-ink-secondary">/month</p>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-border-default pt-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-xs font-medium capitalize text-ink-secondary">
              <Users className="h-3 w-3 text-ink-muted" />
              {listing.occupancy}
            </span>
            {listing.amenities.slice(0, 2).map((amenity) => (
              <span
                key={amenity}
                className="rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary"
              >
                {amenity}
              </span>
            ))}
            {listing.amenities.length > 2 && (
              <span className="rounded-full bg-subtle px-2 py-1 text-xs text-ink-muted">
                +{listing.amenities.length - 2}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  )
}
