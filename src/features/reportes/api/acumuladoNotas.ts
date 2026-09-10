import { api } from '@/shared/api/client'
import { rutaConConsulta } from '@/shared/api/paged'
import type { FiltroAcumuladoNotas, ReporteAcumuladoNotas } from '@/features/reportes/types'

export async function obtenerReporteAcumuladoNotas(
  idCursoOfertado: number,
  filtros: FiltroAcumuladoNotas,
) {
  const datos = await api.get<ReporteAcumuladoNotas>(
    rutaConConsulta(`/api/cursos-ofertados/${idCursoOfertado}/reportes/acumulado-notas`, {
      incluirAcumuladoParcialI: filtros.incluirAcumuladoParcialI,
      incluirExamenParcialI: filtros.incluirExamenParcialI,
      incluirAcumuladoParcialII: filtros.incluirAcumuladoParcialII,
      incluirExamenParcialII: filtros.incluirExamenParcialII,
    }),
  )
  return {
    encabezado: datos.encabezado,
    filas: datos.filas ?? [],
  }
}
