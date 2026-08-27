import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

export function DetailCard({
  titulo,
  children,
  acciones,
}: {
  titulo?: string
  children: ReactNode
  acciones?: ReactNode
}) {
  return (
    <Card>
      <CardContent sx={{ py: 1.5, px: 2 }}>
        {titulo ? (
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            {titulo}
          </Typography>
        ) : null}
        {children}
      </CardContent>
      {acciones ? <CardActions sx={{ pt: 0 }}>{acciones}</CardActions> : null}
    </Card>
  )
}
