import type { Metadata } from 'next'
import { OwnerApp } from '@/components/owner/owner-app'

export const metadata: Metadata = {
  title: "Owner | Loly's Petals",
  robots: { index: false, follow: false },
}

export default function OwnerPage() {
  return <OwnerApp />
}
