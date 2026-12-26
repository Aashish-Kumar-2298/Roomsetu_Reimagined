import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/india/auth'
import { RoomBrowser } from '@/components/india/room-browser'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function RoomsPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const { city = '' } = await searchParams
  const cookieStore = await cookies()
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)
  if (!session) {
    const next = city ? `/rooms?city=${encodeURIComponent(city.slice(0, 80))}` : '/rooms'
    redirect(`/login?next=${encodeURIComponent(next)}`)
  }
  return <RoomBrowser key={city} initialCity={city.slice(0, 80)} />
}
