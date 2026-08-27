import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

export function ListaCompacta({ children }: { children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      {children}
    </Paper>
  )
}

export function FilaCompacta({
  titulo,
  secundario,
  meta,
  destacado,
  estado,
  acciones,
}: {
  titulo: string
  secundario?: string
  meta?: string
  destacado?: string
  estado?: ReactNode
  acciones?: ReactNode
}) {
  return (
    <Box
      sx={{
        px: 2,
        py: 1.25,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-child': { borderBottom: 0 },
        display: 'flex',
        gap: 1,
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        flexDirection: { xs: 'column', sm: 'row' },
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Typography variant="subtitle1">{titulo}</Typography>
          {destacado ? (
            <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>
              {destacado}
            </Typography>
          ) : null}
        </Stack>
        {secundario ? (
          <Typography variant="body2" color="text.secondary">
            {secundario}
          </Typography>
        ) : null}
        {meta ? (
          <Typography variant="body2" color="text.secondary">
            {meta}
          </Typography>
        ) : null}
      </Box>
      <Stack
        direction="row"
        spacing={0.75}
        sx={{
          alignItems: 'center',
          flexShrink: 0,
          alignSelf: { xs: 'stretch', sm: 'center' },
          justifyContent: { xs: 'space-between', sm: 'flex-end' },
        }}
      >
        {estado}
        {acciones}
      </Stack>
    </Box>
  )
}
