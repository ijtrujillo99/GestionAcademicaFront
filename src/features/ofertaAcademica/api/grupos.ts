import { api } from '@/shared/api/client'
import type { Grupo, GrupoEscritura } from '@/features/ofertaAcademica/types'

export function obtenerGrupos() {
  return api.get<Grupo[]>('/api/grupos')
}

export function crearGrupo(cuerpo: GrupoEscritura) {
  return api.post<Grupo>('/api/grupos', cuerpo)
}

export function editarGrupo(id: number, cuerpo: GrupoEscritura) {
  return api.put<Grupo>(`/api/grupos/${id}`, cuerpo)
}
