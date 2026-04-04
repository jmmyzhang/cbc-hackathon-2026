import type { Metadata, Viewport } from 'next'
import { DM_Sans } from 'next/font/google'
import './globals.css'
import SafetyBanner from '@/components/shared/SafetyBanner'
import BottomNav from '@/components/shared/BottomNav'
import Providers from './providers'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Soma',
  description: 'Explore your body sensations to understand your emotional states',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Soma',
  },
}

export const viewport: Viewport = {
  themeColor: '#C96B3F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={dmSans.variable}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body>
        <Providers>
          <SafetyBanner />
          <main style={{ paddingTop: 'calc(36px + env(safe-area-inset-top))', paddingBottom: 'calc(86px + env(safe-area-inset-bottom))' }}>
            {children}
          </main>
          <BottomNav />
        </Providers>
      </body>
    </html>
  )
}
