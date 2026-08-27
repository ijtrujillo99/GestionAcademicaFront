import { api } from '@/shared/api/client'
import type { AreaConocimiento, AreaEscritura } from '@/features/estructuraAcademica/types'

export function obtenerAreas() {
  return api.get<AreaConocimiento[]>('/api/areas-conocimiento')
}

export function crearArea(cuerpo: AreaEscritura) {
  return api.post<AreaConocimiento>('/api/areas-conocimiento', cuerpo)
}

export function editarArea(id: number, cuerpo: AreaEscritura) {
  return api.put<AreaConocimiento>(`/api/areas-conocimiento/${id}`, cuerpo)
}
