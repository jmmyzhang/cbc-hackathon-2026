import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import InsightsView from '@/components/Results/InsightsView'

interface Props {
  params: Promise<{ sessionId: string }>
}

export default async function SessionInsightsPage({ params }: Props) {
  const { sessionId } = await params
  const supabase = await createClient()

  const { data: session, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .single()

  if (error || !session) notFound()

  return (
    <InsightsView
      claudeResponse={session.claude_response}
      sensationMap={session.sensation_map}
      backHref="/history"
      backLabel="History"
      sessionId={sessionId}
      initialConfirmations={session.user_confirmations}
    />
  )
}
