import type { Metadata } from 'next'
import { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'PairSplit — Couples Budgeting',
  description: 'Track shared and personal expenses together.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0d0d0f] text-white">{children}</body>
    </html>
  )
}
