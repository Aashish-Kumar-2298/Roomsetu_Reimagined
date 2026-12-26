'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, MapPin, Menu, Plus, User, X } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { suggestedCities } from '@shared/india/locations'
import { useAuthStore } from '@/lib/auth-store'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/rooms', label: 'Rooms' },
  { href: '/roommates', label: 'Roommates' },
]

export function IndiaNavigation() {
  const path = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const { isAuthenticated, user } = useAuthStore()

  return (
    <header className="sticky top-0 z-50 border-b border-border-default bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-ink-primary text-sm font-bold text-surface dark:bg-ink-primary dark:text-canvas">
              R
            </span>
            <span className="text-[17px] font-bold tracking-[-0.02em] text-ink-primary">
              Roomsetu
            </span>
          </Link>

          {/* Subtle City Switcher */}
          <div className="hidden md:block">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-default bg-subtle px-3 text-[13px] font-medium text-ink-primary transition-colors duration-150 hover:border-border-strong"
                >
                  <MapPin className="h-3.5 w-3.5 text-ink-secondary" />
                  <span>All India</span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-80 w-52 overflow-y-auto rounded-2xl border-border-default bg-surface p-1.5 shadow-lg" align="start">
                <DropdownMenuLabel className="px-2.5 py-1.5 text-xs font-medium text-ink-secondary">
                  Explore cities
                </DropdownMenuLabel>
                <DropdownMenuItem asChild className="rounded-lg">
                  <Link href="/rooms">All India</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border-default" />
                {suggestedCities.map(city => (
                  <DropdownMenuItem key={city} asChild className="rounded-lg">
                    <Link href={'/rooms?city=' + encodeURIComponent(city)}>{city}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Center Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navLinks.map(({ href, label }) => {
            const active = path === href || path.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                  active
                    ? 'bg-brand-soft text-brand-text'
                    : 'text-ink-secondary hover:bg-subtle hover:text-ink-primary',
                )}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Right Actions — keep 1 primary lime CTA */}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {isAuthenticated && (
            <Link
              href="/account"
              className={cn(
                'inline-flex h-10 items-center rounded-[10px] border px-3.5 text-sm font-medium transition-colors duration-150',
                path === '/account'
                  ? 'border-brand bg-brand-soft text-brand-text'
                  : 'border-border-default bg-surface text-ink-secondary hover:border-border-strong hover:bg-subtle hover:text-ink-primary',
              )}
            >
              Manage Account
            </Link>
          )}
          <Link
            href={isAuthenticated ? '/profile' : '/login'}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-border-default bg-surface px-3.5 text-sm font-medium text-ink-primary transition-colors duration-150 hover:border-border-strong hover:bg-subtle"
          >
            <User className="h-4 w-4 text-ink-secondary" />
            <span>{isAuthenticated && user?.name ? user.name.split(' ')[0] : 'Sign in'}</span>
          </Link>
          <Link
            href={isAuthenticated ? '/rooms/new' : '/register'}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors duration-150 hover:bg-brand-hover"
          >
            {isAuthenticated ? (
              <>
                <Plus className="h-4 w-4" />
                <span>List room</span>
              </>
            ) : (
              <span>Create account</span>
            )}
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
            className="grid h-10 w-10 place-items-center rounded-[10px] border border-border-default bg-surface text-ink-primary transition-colors hover:bg-subtle"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-border-default bg-surface px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map(({ href, label }) => {
              const active = path === href || path.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'flex h-11 items-center rounded-[10px] px-3.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-brand-soft text-brand-text'
                      : 'text-ink-primary hover:bg-subtle',
                  )}
                >
                  {label}
                </Link>
              )
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border-default pt-3">
            <Link
              href={isAuthenticated ? '/account' : '/login'}
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center justify-center rounded-[10px] border border-border-default bg-surface text-sm font-medium text-ink-primary hover:bg-subtle"
            >
              {isAuthenticated ? 'Manage Account' : 'Sign in'}
            </Link>
            <Link
              href={isAuthenticated ? '/rooms/new' : '/register'}
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] bg-brand text-sm font-semibold text-brand-on-primary hover:bg-brand-hover"
            >
              {isAuthenticated ? (
                <>
                  <Plus className="h-4 w-4" />
                  List room
                </>
              ) : (
                'Create account'
              )}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
