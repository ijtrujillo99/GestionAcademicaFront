import { api } from '@/shared/api/client'
import type { ClaseAsistencia } from '@/features/asistencia/types'

export function obtenerAsistencia(claseId: number) {
  return api.get<ClaseAsistencia>(`/api/clases/${claseId}/asistencias`)
}
