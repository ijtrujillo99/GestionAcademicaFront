import type { ChipProps } from '@mui/material/Chip'

export function colorResultadoAcademico(resultado: string): ChipProps['color'] {
  if (resultado === 'Aprobado') {
    return 'success'
  }
  if (resultado === 'Reprobado') {
    return 'error'
  }
  if (resultado === 'No aprobado - Tarea de Curso') {
    return 'warning'
  }
  if (resultado === 'En curso') {
    return 'info'
  }
  return 'default'
}
