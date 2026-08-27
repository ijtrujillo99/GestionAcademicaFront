import { api } from '@/shared/api/client'
import type { ReporteSituacionAcademica } from '@/features/reportes/types'

export function obtenerReporteSituacionAcademica(idCursoOfertado: number) {
  return api.get<ReporteSituacionAcademica[]>(
    `/api/cursos-ofertados/${idCursoOfertado}/reportes/situacion-academica`,
  )
}
