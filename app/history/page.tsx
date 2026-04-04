import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import HistoryList from '@/components/History/HistoryList'

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const list = sessions ?? []

  let patternInsight: string | null = null
  if (list.length >= 5) {
    const { data: pattern } = await supabase
      .from('patterns')
      .select('insight')
      .eq('user_id', user.id)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single()
    patternInsight = pattern?.insight ?? null
  }

  if (list.length === 0) {
    return (
      <Box sx={{ px: 2.5, pt: 0.5, pb: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>History</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>0 sessions</Typography>
        <Box sx={{ mt: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, textAlign: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C8D4A8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" /><path d="M12 7v5l4 2" />
          </svg>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>No sessions yet</Typography>
          <Typography variant="body2" sx={{ color: 'text.disabled', lineHeight: 1.5 }}>
            Complete your first body map check-in to see your history here.
          </Typography>
          <Button
            href="/map"
            variant="contained"
            color="primary"
            size="large"
            sx={{ mt: 1, borderRadius: 3.5 }}
          >
            Start a check-in
          </Button>
        </Box>
      </Box>
    )
  }

  return (
    <Box sx={{ px: 2.5, pt: 0.5, pb: 2.5 }}>
      <HistoryList sessions={list} patternInsight={patternInsight} />
    </Box>
  )
}
