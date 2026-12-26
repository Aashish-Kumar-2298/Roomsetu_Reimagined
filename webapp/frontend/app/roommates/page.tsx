import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SESSION_COOKIE_NAME, verifySessionToken } from '@backend/india/auth'
import { RoommateFinder } from '@/components/india/roommate-finder'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function RoommatesPage() {
  const cookieStore = await cookies()
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)
  if (!session) {
    redirect('/login?next=%2Froommates')
  }
  return <RoommateFinder />
}
