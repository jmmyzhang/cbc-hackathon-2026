import Link from 'next/link'
import { CRISIS_RESPONSE } from '@/lib/safety'

export default function CrisisPage() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80dvh',
      padding: '0 24px',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: 48, marginBottom: 20 }} aria-hidden="true">🫂</div>

      <h1 style={{ fontSize: 20, fontWeight: 700, color: '#253018', margin: '0 0 12px' }}>
        You don&apos;t have to go through this alone
      </h1>

      <p style={{ fontSize: 14, color: '#5E6E42', lineHeight: 1.6, margin: '0 0 28px', maxWidth: 320 }}>
        {CRISIS_RESPONSE.message}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 320 }}>
        {CRISIS_RESPONSE.resources.map(resource => (
          <a
            key={resource.name}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              padding: '16px 20px',
              borderRadius: 14,
              background: '#FFFFFF',
              border: '1.5px solid #C8D4A8',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
            aria-label={`${resource.name} — ${resource.contact} (opens in new tab)`}
          >
            <p style={{ fontSize: 13, fontWeight: 700, color: '#253018', margin: '0 0 2px' }}>
              {resource.name}
            </p>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#C96B3F', margin: 0 }}>
              {resource.contact}
            </p>
          </a>
        ))}
      </div>

      <Link
        href="/map"
        style={{
          marginTop: 32,
          fontSize: 13,
          color: '#8A9A6E',
          textDecoration: 'underline',
        }}
      >
        Return to BodyMap
      </Link>
    </div>
  )
}
