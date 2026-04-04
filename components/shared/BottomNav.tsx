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
        borderRadius: 24,
        textDecoration: 'none',
        background: isActive ? '#C96B3F' : 'transparent',
        color: isActive ? '#FFFFFF' : '#8A9A6E',
        transition: 'background 200ms ease',
        minHeight: 44,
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
            background: isActive ? 'rgba(255,255,255,0.35)' : 'rgba(201,107,63,0.25)',
            transform: 'scale(0)',
            animation: 'ripple 500ms ease-out forwards',
            pointerEvents: 'none',
          }}
        />
      ))}
      {icon}
      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.4px' }}>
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
        background: '#E8EDD6', borderTop: '1px solid #C8D4A8',
        padding: '10px 14px', paddingBottom: 'calc(18px + env(safe-area-inset-bottom))',
        display: 'flex', justifyContent: 'center',
      }}
    >
      <div style={{
        display: 'flex', width: '100%', height: 58,
        background: '#FFFFFF', borderRadius: 32,
        border: '1px solid #C8D4A8', padding: 4, gap: 0,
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
