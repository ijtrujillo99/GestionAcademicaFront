import { api } from '@/shared/api/client'
import type { FiltroFechasReporte, ReporteAsistenciaSesion } from '@/features/reportes/types'
import { rutaConFechas } from '@/features/reportes/utils/presentacion'

export async function obtenerReporteAsistenciaSesion(
  idCursoOfertado: number,
  filtros?: FiltroFechasReporte,
) {
  const datos = await api.get<ReporteAsistenciaSesion>(
    rutaConFechas(`/api/cursos-ofertados/${idCursoOfertado}/reportes/asistencia-sesion`, filtros),
  )
  return {
    sesiones: datos.sesiones ?? [],
    porSexo: datos.porSexo ?? [],
  }
}
