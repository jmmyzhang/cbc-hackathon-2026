'use client'

import Link from 'next/link'

export default function SafetyBanner() {
  return (
    <div
      className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 flex items-center justify-center px-4 py-2 text-xs"
      style={{
        backgroundColor: 'rgba(29,158,117,0.08)',
        borderBottom: '1px solid rgba(29,158,117,0.2)',
        color: 'rgba(28,28,26,0.7)',
      }}
      role="complementary"
      aria-label="Crisis resources"
    >
      <span>In crisis?&nbsp;</span>
      <Link
        href="https://988lifeline.org"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline"
        style={{ color: '#1D9E75' }}
        aria-label="Call or text 988 — 988 Suicide and Crisis Lifeline (opens in new tab)"
      >
        Call or text 988
      </Link>
      <span>&nbsp;·&nbsp;</span>
      <Link
        href="https://www.crisistextline.org"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline"
        style={{ color: '#1D9E75' }}
        aria-label="Text HOME to 741741 — Crisis Text Line (opens in new tab)"
      >
        Text HOME to 741741
      </Link>
    </div>
  )
}
