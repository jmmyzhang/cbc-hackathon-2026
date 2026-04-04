import { redirect } from 'next/navigation'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { createClient } from '@/lib/supabase/server'

export default async function InsightsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: session } = await supabase
    .from('sessions')
    .select('id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (session?.id) redirect(`/insights/${session.id}`)

  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '70dvh',
      px: 3, textAlign: 'center', gap: 2,
    }}>
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#C8D4A8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
      </svg>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>No insights yet</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
        Complete a body map check-in and tap Analyze to see your emotional insights here.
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
  )
}
