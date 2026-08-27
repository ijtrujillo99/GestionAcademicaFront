import { api } from '@/shared/api/client'
import type { ParcialResumen } from '@/features/evaluaciones/types'

export function obtenerParciales(idCursoOfertado: number) {
  return api.get<ParcialResumen[]>(`/api/cursos-ofertados/${idCursoOfertado}/parciales`)
}
