import { api } from '@/shared/api/client'
import type { Aula, AulaEscritura } from '@/features/ofertaAcademica/types'

export function obtenerAulas() {
  return api.get<Aula[]>('/api/aulas')
}

export function crearAula(cuerpo: AulaEscritura) {
  return api.post<Aula>('/api/aulas', cuerpo)
}

export function editarAula(id: number, cuerpo: AulaEscritura) {
  return api.put<Aula>(`/api/aulas/${id}`, cuerpo)
}
