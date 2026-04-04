'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  {
    href: '/map',
    label: 'Map',
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle
          cx="12" cy="10" r="7"
          stroke={active ? '#1D9E75' : 'currentColor'}
          strokeWidth="2"
          fill={active ? 'rgba(29,158,117,0.15)' : 'none'}
        />
        <path
          d="M12 3v14M5 10h14"
          stroke={active ? '#1D9E75' : 'currentColor'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    href: '/history',
    label: 'History',
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="4" y="4" width="16" height="16" rx="3"
          stroke={active ? '#1D9E75' : 'currentColor'}
          strokeWidth="2"
          fill={active ? 'rgba(29,158,117,0.15)' : 'none'}
        />
        <path
          d="M8 9h8M8 13h5"
          stroke={active ? '#1D9E75' : 'currentColor'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    href: '/profile',
    label: 'Profile',
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle
          cx="12" cy="8" r="4"
          stroke={active ? '#1D9E75' : 'currentColor'}
          strokeWidth="2"
          fill={active ? 'rgba(29,158,117,0.15)' : 'none'}
        />
        <path
          d="M4 20c0-4 3.6-6 8-6s8 2 8 6"
          stroke={active ? '#1D9E75' : 'currentColor'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
]

export default function BottomNav() {
  const pathname = usePathname()

  // Don't show nav on auth pages
  if (pathname.startsWith('/login') || pathname.startsWith('/auth')) {
    return null
  }

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 flex items-center justify-around px-2"
      style={{
        backgroundColor: '#FAFAF9',
        borderTop: '1px solid rgba(0,0,0,0.10)',
        height: `calc(56px + env(safe-area-inset-bottom))`,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      aria-label="Main navigation"
    >
      {NAV_ITEMS.map(item => {
        const isActive = pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center justify-center gap-1 flex-1 py-2"
            style={{
              color: isActive ? '#1D9E75' : 'rgba(28,28,26,0.5)',
              textDecoration: 'none',
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.icon(isActive)}
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
