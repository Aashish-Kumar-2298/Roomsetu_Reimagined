'use client'
import { usePathname } from 'next/navigation'
import { Footer } from '@/components/footer'

export function IndiaFooter() {
  const path = usePathname()
  // Legacy prototype pages already render their own footer.
  return path === '/' || path === '/roommates' || path === '/account' || path.startsWith('/rooms')
    ? <Footer /> : null
}
