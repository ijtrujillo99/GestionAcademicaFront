import { api } from '@/shared/api/client'
import type { Asignatura, AsignaturaEscritura } from '@/features/estructuraAcademica/types'

export function obtenerAsignaturas() {
  return api.get<Asignatura[]>('/api/asignaturas')
}

export function crearAsignatura(cuerpo: AsignaturaEscritura) {
  return api.post<Asignatura>('/api/asignaturas', cuerpo)
}

export function editarAsignatura(id: number, cuerpo: AsignaturaEscritura) {
  return api.put<Asignatura>(`/api/asignaturas/${id}`, cuerpo)
}
