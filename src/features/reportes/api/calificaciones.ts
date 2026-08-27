import { api } from '@/shared/api/client'
import type { ReporteCalificacionesFila } from '@/features/reportes/types'

export function obtenerReporteCalificaciones(idCursoOfertado: number) {
  return api.get<ReporteCalificacionesFila[]>(
    `/api/cursos-ofertados/${idCursoOfertado}/reportes/calificaciones`,
  )
}
