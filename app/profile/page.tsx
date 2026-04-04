import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ProfileStats from '@/components/Profile/ProfileStats'
import EmotionHeatmap from '@/components/Profile/EmotionHeatmap'
import SignOutButton from '@/components/Profile/SignOutButton'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sessions } = await supabase
    .from('sessions')
    .select('claude_response, user_confirmations, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const allSessions = sessions ?? []

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <Box sx={{ px: 2.5, pt: 0.5, pb: 2.5 }}>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Profile</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
        {user.email} · {allSessions.length} session{allSessions.length !== 1 ? 's' : ''}
      </Typography>

      <EmotionHeatmap sessions={allSessions} />
      <ProfileStats sessions={allSessions} />

      <SignOutButton signOut={signOut} />
    </Box>
  )
}
