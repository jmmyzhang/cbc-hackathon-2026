// app/map/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { SensationMap, AnalyzeResponse } from '@/lib/types'
import BodyMap from '@/components/BodyMap/BodyMap'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

export default function MapPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(map: SensationMap) {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(map),
      })

      const data: AnalyzeResponse = await res.json()

      if ('isCrisis' in data) {
        setError(data.message)
        setLoading(false)
        return
      }

      if ('error' in data) {
        setError(data.error)
        setLoading(false)
        return
      }

      router.push(`/insights/${data.sessionId}`)
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70dvh' }}>
        <LoadingSpinner label="Analyzing your sensations…" />
      </Box>
    )
  }

  return (
    <Box sx={{ pt: 1.5 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, textAlign: 'center', mb: 0.5 }}>
        Body Map
      </Typography>
      <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary', mb: 1.5 }}>
        Tap the regions where you feel something right now.
      </Typography>

      {error && (
        <Paper variant="outlined" sx={{ mx: 2.5, mb: 2, p: 1.75, borderRadius: 3, bgcolor: '#FFF3F0', borderColor: 'rgba(201,107,63,0.27)' }}>
          <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.5 }}>
            {error}
          </Typography>
        </Paper>
      )}

      <BodyMap onSubmit={handleSubmit} />
    </Box>
  )
}
