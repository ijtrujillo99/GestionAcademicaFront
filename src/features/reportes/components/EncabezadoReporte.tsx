import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

export function EncabezadoReporte({
  titulo,
  descripcion,
  acciones,
  extra,
}: {
  cursoId: number
  titulo: string
  descripcion?: string
  acciones?: ReactNode
  extra?: ReactNode
}) {
  return (
    <Stack spacing={1.5}>
      <Stack
        direction="row"
        spacing={1.5}
        useFlexGap
        sx={{
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <Typography variant="h2">{titulo}</Typography>
          {descripcion ? (
            <Typography color="text.secondary">{descripcion}</Typography>
          ) : null}
        </div>
        {acciones}
      </Stack>
      {extra}
    </Stack>
  )
}
