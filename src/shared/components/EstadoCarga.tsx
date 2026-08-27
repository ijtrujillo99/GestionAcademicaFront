import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { mensajeError } from '@/shared/api/errors'

export function EstadoCarga({ etiqueta = 'Cargando…' }: { etiqueta?: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
        py: 6,
      }}
    >
      <CircularProgress size={36} />
      <Typography color="text.secondary">{etiqueta}</Typography>
    </Box>
  )
}

export function ErrorCarga({ error, mensaje }: { error: unknown; mensaje?: string }) {
  const detalle = mensajeError(error)

  return (
    <Alert severity="error" sx={{ mt: 2 }}>
      {mensaje ? (
        <>
          {mensaje}
          {detalle ? ` ${detalle}` : null}
        </>
      ) : (
        detalle
      )}
    </Alert>
  )
}
