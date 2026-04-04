'use client'

export default function SafetyBanner() {
  return (
    <div
      role="complementary"
      aria-label="Crisis resources"
      style={{
        position: 'fixed',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 430,
        zIndex: 50,
        backgroundColor: 'rgba(29,158,117,0.08)',
        borderBottom: '1px solid rgba(29,158,117,0.2)',
        paddingTop: 'calc(env(safe-area-inset-top) + 8px)',
        paddingBottom: 8,
        paddingLeft: 16,
        paddingRight: 16,
        textAlign: 'center',
        fontSize: 12,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
        color: 'rgba(28,28,26,0.7)',
      }}
    >
      In crisis?{' '}
      <a
        href="https://988lifeline.org"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#1D9E75', fontWeight: 600, textDecoration: 'underline' }}
        aria-label="Call or text 988 — 988 Suicide and Crisis Lifeline (opens in new tab)"
      >
        Call or text 988
      </a>
      {' · '}
      <a
        href="https://www.crisistextline.org"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#1D9E75', fontWeight: 600, textDecoration: 'underline' }}
        aria-label="Text HOME to 741741 — Crisis Text Line (opens in new tab)"
      >
        Text HOME to 741741
      </a>
    </div>
  )
}
