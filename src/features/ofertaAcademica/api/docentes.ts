import { api } from '@/shared/api/client'
import type { Docente, DocenteEscritura } from '@/features/ofertaAcademica/types'

export function obtenerDocentes() {
  return api.get<Docente[]>('/api/docentes')
}

export function crearDocente(cuerpo: DocenteEscritura) {
  return api.post<Docente>('/api/docentes', cuerpo)
}

export function editarDocente(id: number, cuerpo: DocenteEscritura) {
  return api.put<Docente>(`/api/docentes/${id}`, cuerpo)
}
