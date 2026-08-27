import { api } from '@/shared/api/client'
import type { PeriodoAcademico, PeriodoEscritura } from '@/features/ofertaAcademica/types'

export function obtenerPeriodos() {
  return api.get<PeriodoAcademico[]>('/api/periodos-academicos')
}

export function crearPeriodo(cuerpo: PeriodoEscritura) {
  return api.post<PeriodoAcademico>('/api/periodos-academicos', cuerpo)
}

export function editarPeriodo(id: number, cuerpo: PeriodoEscritura) {
  return api.put<PeriodoAcademico>(`/api/periodos-academicos/${id}`, cuerpo)
}
