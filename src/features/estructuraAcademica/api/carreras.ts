import { api } from '@/shared/api/client'
import type { Carrera, CarreraEscritura } from '@/features/estructuraAcademica/types'

export function obtenerCarreras() {
  return api.get<Carrera[]>('/api/carreras')
}

export function crearCarrera(cuerpo: CarreraEscritura) {
  return api.post<Carrera>('/api/carreras', cuerpo)
}

export function editarCarrera(id: number, cuerpo: CarreraEscritura) {
  return api.put<Carrera>(`/api/carreras/${id}`, cuerpo)
}
