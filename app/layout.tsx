import type { Metadata, Viewport } from 'next'
import './globals.css'
import SafetyBanner from '@/components/shared/SafetyBanner'
import BottomNav from '@/components/shared/BottomNav'

export const metadata: Metadata = {
  title: 'BodyMap',
  description: 'Explore your body sensations to understand your emotional states',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BodyMap',
  },
}

export const viewport: Viewport = {
  themeColor: '#1D9E75',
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
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body>
        <SafetyBanner />
        <main style={{ paddingTop: 'calc(36px + env(safe-area-inset-top))', paddingBottom: 'calc(86px + env(safe-area-inset-bottom))' }}>
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  )
}
