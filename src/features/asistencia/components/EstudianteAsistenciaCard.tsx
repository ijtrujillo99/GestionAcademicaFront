import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { AsistenciaFila, EstadoAsistencia } from '@/features/asistencia/types'
import { colorEstadoAsistencia } from '@/features/asistencia/utils/colorEstado'

export function EstudianteAsistenciaCard({
  fila,
  estados,
  seleccionado,
  onSeleccionar,
}: {
  fila: AsistenciaFila
  estados: EstadoAsistencia[]
  seleccionado: number | null
  onSeleccionar: (idEstado: number) => void
}) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="subtitle1">{fila.nombre}</Typography>
        <Typography color="text.secondary" variant="body2">
          {fila.carnet}
        </Typography>
        <Stack direction="row" spacing={0.75} useFlexGap sx={{ mb: 1, flexWrap: 'wrap' }}>
          {fila.esOficial ? null : (
            <Chip size="small" label="No oficial" sx={{ height: 22, fontSize: '0.75rem' }} />
          )}
          {fila.estadoInscripcion === 'Activa' ? null : (
            <Chip
              size="small"
              color="warning"
              label={fila.estadoInscripcion}
              sx={{ height: 22, fontSize: '0.75rem' }}
            />
          )}
          {seleccionado === null ? (
            <Chip size="small" variant="outlined" label="Sin registro" sx={{ height: 22, fontSize: '0.75rem' }} />
          ) : null}
        </Stack>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {estados.map((estado) => {
            const activo = seleccionado === estado.idEstadoAsistencia
            return (
              <Button
                key={estado.idEstadoAsistencia}
                variant={activo ? 'contained' : 'outlined'}
                color={colorEstadoAsistencia(estado.nombre)}
                onClick={() => onSeleccionar(estado.idEstadoAsistencia)}
                sx={{ flex: '1 1 40%', minHeight: 48 }}
              >
                {estado.nombre}
              </Button>
            )
          })}
        </Stack>
      </CardContent>
    </Card>
  )
}
