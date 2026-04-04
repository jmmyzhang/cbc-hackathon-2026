'use client'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import { ClaudeHypothesis, ConfidenceLevel } from '@/lib/types'

const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  high: 'Strong match',
  medium: 'Medium match',
  low: 'Gentle match',
}

const CONFIDENCE_DEFAULT_SCORE: Record<ConfidenceLevel, number> = {
  high: 8,
  medium: 5,
  low: 3,
}

function BoxRating({ score, onChange }: { score: number; onChange: (n: number) => void }) {
  return (
    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'nowrap' }}>
      {Array.from({ length: 10 }, (_, i) => (
        <Box
          key={i}
          component="button"
          type="button"
          onClick={() => onChange(i + 1)}
          aria-label={`Rate ${i + 1} out of 10`}
          aria-pressed={i < score}
          sx={{
            width: 26, height: 20, borderRadius: '4px',
            border: i < score ? 'none' : '1px solid',
            borderColor: 'divider',
            bgcolor: i < score ? 'primary.main' : '#EDF0E4',
            cursor: 'pointer',
            padding: 0,
            minHeight: 'unset',
            minWidth: 'unset',
            flexShrink: 0,
            transition: 'background 120ms ease',
          }}
        />
      ))}
    </Box>
  )
}

interface Props {
  hypothesis: ClaudeHypothesis
  index: number
  score: number
  onScoreChange: (score: number) => void
}

export default function HypothesisCard({ hypothesis, index, score, onScoreChange }: Props) {
  return (
    <Card>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2, '&:last-child': { pb: 2 } }}>
        {/* Header row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box sx={{
              width: 36, height: 36, borderRadius: '10px',
              bgcolor: 'rgba(201,107,63,0.09)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16,
            }}>
              {['🫁', '💫', '🌊', '⚡', '🌿'][index % 5]}
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {hypothesis.emotion}
            </Typography>
          </Box>
          <Chip
            label={CONFIDENCE_LABEL[hypothesis.confidence]}
            size="small"
            sx={{
              fontSize: 11, fontWeight: 600, height: 26,
              bgcolor: 'rgba(201,107,63,0.09)',
              color: 'primary.main',
              borderRadius: 999,
            }}
          />
        </Box>

        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
          {hypothesis.explanation}
        </Typography>

        <Divider />

        <Box>
          <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: 'text.disabled', letterSpacing: '0.8px', textTransform: 'uppercase', mb: 1.25 }}>
            How much does this resonate? — {score}/10
          </Typography>
          <BoxRating score={score} onChange={onScoreChange} />
        </Box>
      </CardContent>
    </Card>
  )
}
