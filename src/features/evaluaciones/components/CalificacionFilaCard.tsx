import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { CalificacionFila } from '@/features/evaluaciones/types'
import { colorEstadoInscripcion } from '@/features/estudiantes/utils/colorEstado'

export type BorradorCalificacion = {
  puntaje: string
  observacion: string
}

const chipDenso = { height: 22, fontSize: '0.75rem' }

export function CalificacionFilaCard({
  fila,
  borrador,
  errorNota,
  onChange,
}: {
  fila: CalificacionFila
  borrador: BorradorCalificacion
  errorNota?: string
  onChange: (siguiente: BorradorCalificacion) => void
}) {
  return (
    <Box
      sx={{
        px: 2,
        py: 1.25,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-child': { borderBottom: 0 },
      }}
    >
      <Stack spacing={1}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1">{fila.nombre}</Typography>
            <Typography variant="body2" color="text.secondary">
              {fila.carnet}
            </Typography>
          </Box>
          <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap', flexShrink: 0 }}>
            {fila.estadoInscripcion ? (
              <Chip
                size="small"
                color={colorEstadoInscripcion(fila.estadoInscripcion)}
                label={fila.estadoInscripcion}
                sx={chipDenso}
              />
            ) : null}
            {fila.esOficial ? null : (
              <Chip size="small" variant="outlined" label="No oficial" sx={chipDenso} />
            )}
          </Stack>
        </Stack>
        <Stack spacing={1}>
          <TextField
            label="Nota"
            value={borrador.puntaje}
            placeholder="—"
            error={Boolean(errorNota)}
            helperText={errorNota}
            onChange={(evento) => onChange({ ...borrador, puntaje: evento.target.value })}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            size="small"
            fullWidth
          />
          <TextField
            label="Observación"
            value={borrador.observacion}
            onChange={(evento) => onChange({ ...borrador, observacion: evento.target.value })}
            size="small"
            fullWidth
          />
        </Stack>
      </Stack>
    </Box>
  )
}
