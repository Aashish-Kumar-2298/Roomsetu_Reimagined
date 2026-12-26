import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ArrowLeft, Home } from 'lucide-react'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/india/auth'
import { RoomForm } from '@/components/india/room-form'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function NewRoomPage() {
  const cookieStore = await cookies()
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)
  if (!session) {
    redirect('/login?next=%2Frooms%2Fnew')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary">
        <ArrowLeft className="h-4 w-4" />
        Back to rooms
      </Link>
      <div className="mb-8 mt-5 flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border-default bg-surface text-ink-primary">
          <Home className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-ink-primary">List a room</h1>
          <p className="mt-1 text-sm text-ink-secondary">Publish a vacancy anywhere in India.</p>
        </div>
      </div>
      <RoomForm />
    </div>
  )
}
