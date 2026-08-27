import { api } from '@/shared/api/client'
import type { Estudiante } from '@/features/estudiantes/types'

export function obtenerEstudiante(id: number) {
  return api.get<Estudiante>(`/api/estudiantes/${id}`)
}
