import { api } from '@/shared/api/client'
import type { FiltroFechasReporte, ReporteAsistenciaEstudiante } from '@/features/reportes/types'
import { rutaConFechas } from '@/features/reportes/utils/presentacion'

export function obtenerReporteAsistenciaEstudiante(
  idCursoOfertado: number,
  filtros?: FiltroFechasReporte,
) {
  return api.get<ReporteAsistenciaEstudiante[]>(
    rutaConFechas(
      `/api/cursos-ofertados/${idCursoOfertado}/reportes/asistencia-estudiante`,
      filtros,
    ),
  )
}
