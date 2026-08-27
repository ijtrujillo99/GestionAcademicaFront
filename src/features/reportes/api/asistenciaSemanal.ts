import { api } from '@/shared/api/client'
import type { FiltroFechasReporte, ReporteAsistenciaSemanal } from '@/features/reportes/types'
import { rutaConFechas } from '@/features/reportes/utils/presentacion'

export function obtenerReporteAsistenciaSemanal(
  idCursoOfertado: number,
  filtros?: FiltroFechasReporte,
) {
  return api.get<ReporteAsistenciaSemanal[]>(
    rutaConFechas(`/api/cursos-ofertados/${idCursoOfertado}/reportes/asistencia-semanal`, filtros),
  )
}
