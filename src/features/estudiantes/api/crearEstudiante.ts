import { api } from '@/shared/api/client'
import type { CrearEstudianteCuerpo, Estudiante } from '@/features/estudiantes/types'

export function crearEstudiante(cuerpo: CrearEstudianteCuerpo) {
  return api.post<Estudiante>('/api/estudiantes', cuerpo)
}
