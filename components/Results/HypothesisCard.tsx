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

export const CONFIDENCE_DEFAULT_SCORE: Record<ConfidenceLevel, number> = {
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
            border: i < score ? 'none' : '1px solid #F0DDD8',
            bgcolor: i < score ? '#D4904A' : '#F0DDD8',  // Honey fill, Petal empty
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
  isTop?: boolean
}

export default function HypothesisCard({ hypothesis, index, score, onScoreChange, isTop = false }: Props) {
  return (
    <Card sx={{ opacity: isTop ? 1 : 0.6, transition: 'opacity 200ms ease' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2, '&:last-child': { pb: 2 } }}>
        {/* Header row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontSize: 15, fontWeight: 500, color: '#2C1010' }}>
            {hypothesis.emotion}
          </Typography>
          <Chip
            label={CONFIDENCE_LABEL[hypothesis.confidence]}
            size="small"
            sx={{
              fontSize: 11, fontWeight: 400, height: 24,
              bgcolor: '#F0DDD8',
              color: '#9E4F4F',
              borderRadius: 999,
              '& .MuiChip-label': { px: 1.25 },
            }}
          />
        </Box>

        <Typography sx={{ fontSize: 12, color: '#9E4F4F', lineHeight: 1.5 }}>
          {hypothesis.explanation}
        </Typography>

        <Divider />

        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1.25 }}>
            <Typography sx={{ fontSize: 11, color: '#D4A0A0', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              How much does this resonate?
            </Typography>
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: '#A06030' }}>
              {score}/10
            </Typography>
          </Box>
          <BoxRating score={score} onChange={onScoreChange} />
        </Box>
      </CardContent>
    </Card>
  )
}
