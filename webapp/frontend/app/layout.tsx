import type React from "react"
import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { IndiaNavigation } from "@/components/india/navigation"
import { IndiaFooter } from "@/components/india/footer"
import { ThemeProvider } from "@/components/theme-provider"
import { ErrorBoundary } from "@/components/error-boundary"
import { SessionGuard } from "@/components/session-guard"
import { LocationProvider } from "@/lib/location-context"
import "./globals.css"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Roomsetu — Rooms & Flatmates across India",
  description: "Discover verified rooms, PGs, shared flats, and compatible flatmates across India.",
  keywords: [
    "student rooms",
    "PG",
    "paying guest",
    "hostel",
    "shared flat",
    "flatmate matching",
    "India",
  ],
  icons: {
    icon: "/roomsetu-icon.png",
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F8FC" },
    { media: "(prefers-color-scheme: dark)", color: "#0A101D" },
  ],
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-canvas font-sans text-ink-primary antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <LocationProvider>
            <IndiaNavigation />
            <ErrorBoundary>
              <main className="min-h-[calc(100vh-4rem)]">{children}</main>
            </ErrorBoundary>
            <IndiaFooter />
            <SessionGuard />
            <Analytics />
          </LocationProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
