'use client'

import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { usePathname } from 'next/navigation'

const HIDDEN_ON = ['/login', '/callback']

export default function SafetyBanner() {
  const pathname = usePathname()
  if (HIDDEN_ON.some(p => pathname.startsWith(p))) return null

  return (
    <Box
      component="div"
      role="complementary"
      aria-label="Crisis resources"
      sx={{
        position: 'fixed',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 430,
        zIndex: 50,
        backgroundColor: '#A84040',
        paddingTop: 'calc(env(safe-area-inset-top) + 8px)',
        paddingBottom: '8px',
        paddingLeft: '16px',
        paddingRight: '16px',
        textAlign: 'center',
        fontSize: 12,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
        color: '#FAF5F2',
      }}
    >
      In crisis?{' '}
      <Link
        href="https://988lifeline.org"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Call or text 988 — 988 Suicide and Crisis Lifeline (opens in new tab)"
        sx={{ color: '#FAE8CC', fontWeight: 600 }}
      >
        Call or text 988
      </Link>
      {' · '}
      <Link
        href="https://www.crisistextline.org"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Text HOME to 741741 — Crisis Text Line (opens in new tab)"
        sx={{ color: '#FAE8CC', fontWeight: 600 }}
      >
        Text HOME to 741741
      </Link>
    </Box>
  )
}
