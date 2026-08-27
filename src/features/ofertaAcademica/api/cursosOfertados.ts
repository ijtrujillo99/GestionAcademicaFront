import { api } from '@/shared/api/client'
import type { CursoOfertadoDetalle, CursoOfertadoEscritura } from '@/features/ofertaAcademica/types'

export function obtenerCursoOfertado(id: number) {
  return api.get<CursoOfertadoDetalle>(`/api/cursos-ofertados/${id}`)
}

export function crearCursoOfertado(cuerpo: CursoOfertadoEscritura) {
  return api.post<CursoOfertadoDetalle>('/api/cursos-ofertados', cuerpo)
}

export function editarCursoOfertado(id: number, cuerpo: CursoOfertadoEscritura) {
  return api.put<CursoOfertadoDetalle>(`/api/cursos-ofertados/${id}`, cuerpo)
}
