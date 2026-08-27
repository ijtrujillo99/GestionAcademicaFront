import { api } from '@/shared/api/client'
import type { ClaseResumen } from '@/features/asistencia/types'

export function obtenerClases(cursoId: number) {
  return api.get<ClaseResumen[]>(`/api/cursos-ofertados/${cursoId}/clases`)
}
