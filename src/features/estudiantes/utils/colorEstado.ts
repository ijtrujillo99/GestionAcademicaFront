import type { ChipProps } from '@mui/material/Chip'

export function colorEstadoInscripcion(nombre: string): ChipProps['color'] {
  if (nombre === 'Activa') {
    return 'success'
  }
  if (nombre === 'Pendiente') {
    return 'warning'
  }
  return 'default'
}
