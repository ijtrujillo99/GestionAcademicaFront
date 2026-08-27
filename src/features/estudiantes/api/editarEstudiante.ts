import { api } from '@/shared/api/client'
import type { CrearEstudianteCuerpo, Estudiante } from '@/features/estudiantes/types'

export function editarEstudiante(id: number, cuerpo: CrearEstudianteCuerpo) {
  return api.put<Estudiante>(`/api/estudiantes/${id}`, cuerpo)
}
