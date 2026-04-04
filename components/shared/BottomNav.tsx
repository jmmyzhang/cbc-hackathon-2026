'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'

const NAV_ITEMS = [
  {
    href: '/map',
    label: 'MAP',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="10" r="6" /><line x1="12" y1="2" x2="12" y2="22" /><line x1="6" y1="10" x2="18" y2="10" />
      </svg>
    ),
  },
  {
    href: '/insights',
    label: 'INSIGHTS',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
      </svg>
    ),
  },
  {
    href: '/history',
    label: 'HISTORY',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" />
      </svg>
    ),
  },
  {
    href: '/profile',
    label: 'PROFILE',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
      </svg>
    ),
  },
]

const HIDDEN_ON = ['/login', '/callback']

type Ripple = { id: number; x: number; y: number }

function NavItem({ href, label, icon, isActive }: {
  href: string; label: string; icon: React.ReactNode; isActive: boolean
}) {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const nextId = useRef(0)

  function handlePointerDown(e: React.PointerEvent<HTMLAnchorElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = nextId.current++
    setRipples(prev => [...prev, { id, x, y }])
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 500)
  }

  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      onPointerDown={handlePointerDown}
      style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        borderRadius: 8,
        textDecoration: 'none',
        background: isActive ? '#5C2A2A' : 'transparent',
        color: isActive ? '#F0DDD8' : '#D4A0A0',
        transition: 'background 200ms ease, color 200ms ease',
        minHeight: 44,
        padding: '6px 4px',
      }}
    >
      {ripples.map(r => (
        <span
          key={r.id}
          style={{
            position: 'absolute',
            left: r.x,
            top: r.y,
            width: 8,
            height: 8,
            marginLeft: -4,
            marginTop: -4,
            borderRadius: '50%',
            background: isActive ? 'rgba(240,221,216,0.2)' : 'rgba(160,96,48,0.2)',
            transform: 'scale(0)',
            animation: 'ripple 500ms ease-out forwards',
            pointerEvents: 'none',
          }}
        />
      ))}
      {icon}
      <span style={{ fontSize: 9, fontWeight: 500, letterSpacing: '0.5px' }}>
        {label}
      </span>
    </Link>
  )
}

export default function BottomNav() {
  const pathname = usePathname()

  if (HIDDEN_ON.some(p => pathname.startsWith(p))) return null

  return (
    <nav
      aria-label="Main navigation"
      style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 430, zIndex: 50,
        background: '#5C2A2A',
        padding: '10px 12px', paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
        display: 'flex', justifyContent: 'center',
      }}
    >
      <div style={{
        display: 'flex', width: '100%', gap: 4,
      }}>
        {NAV_ITEMS.map(item => (
          <NavItem
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            isActive={pathname.startsWith(item.href)}
          />
        ))}
      </div>
    </nav>
  )
}
