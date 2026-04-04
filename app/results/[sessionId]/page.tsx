import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import HypothesisCard from '@/components/Results/HypothesisCard'
import type { Session } from '@/lib/types'

interface Props {
  params: Promise<{ sessionId: string }>
}

export default async function ResultsPage({ params }: Props) {
  const { sessionId } = await params

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .single()

  if (error || !data) {
    notFound()
  }

  const session = data as Session
  const { hypotheses, reflection_prompt, medical_note } = session.claude_response

  return (
    <div style={{ padding: '16px 20px 32px' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#253018', margin: '0 0 4px' }}>
          Your results
        </h1>
        <p style={{ fontSize: 13, color: '#8A9A6E', margin: 0 }}>
          {new Date(session.created_at).toLocaleDateString('en-US', {
            weekday: 'long', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* Medical note — shown first if present */}
      {medical_note && (
        <div style={{
          marginBottom: 16,
          padding: '12px 16px',
          borderRadius: 12,
          background: 'rgba(201,107,63,0.08)',
          border: '1px solid rgba(201,107,63,0.3)',
        }}>
          <p style={{ fontSize: 13, color: '#C96B3F', margin: 0, lineHeight: 1.5 }}>
            <strong>Note:</strong> {medical_note}
          </p>
        </div>
      )}

      {/* Hypothesis cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {hypotheses.map((hypothesis, i) => (
          <HypothesisCard key={i} hypothesis={hypothesis} index={i} />
        ))}
      </div>

      {/* Reflection prompt */}
      <div style={{
        padding: '14px 16px',
        borderRadius: 14,
        background: '#F3F6E9',
        border: '1px solid #C8D4A8',
        marginBottom: 24,
      }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#8A9A6E', letterSpacing: '0.6px', textTransform: 'uppercase', margin: '0 0 6px' }}>
          Reflect
        </p>
        <p style={{ fontSize: 14, color: '#5E6E42', margin: 0, lineHeight: 1.6, fontStyle: 'italic' }}>
          {reflection_prompt}
        </p>
      </div>

      {/* Actions */}
      <Link
        href="/map"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: 52,
          borderRadius: 14,
          background: '#C96B3F',
          color: '#FFFFFF',
          fontSize: 16,
          fontWeight: 700,
          textDecoration: 'none',
        }}
        aria-label="Start a new body map check-in"
      >
        New check-in
      </Link>
    </div>
  )
}
