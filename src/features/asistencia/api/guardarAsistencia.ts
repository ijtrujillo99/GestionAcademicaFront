import { api } from '@/shared/api/client'
import type { AsistenciaCambio, ClaseAsistencia } from '@/features/asistencia/types'

export function guardarAsistencia(claseId: number, cambios: AsistenciaCambio[]) {
  return api.put<ClaseAsistencia>(`/api/clases/${claseId}/asistencias`, cambios)
}
