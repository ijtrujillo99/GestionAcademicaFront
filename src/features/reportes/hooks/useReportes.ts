import { useQuery } from '@tanstack/react-query'
import { obtenerReporteAsistenciaEstudiante } from '@/features/reportes/api/asistenciaEstudiante'
import { obtenerReporteAsistenciaSemanal } from '@/features/reportes/api/asistenciaSemanal'
import { obtenerReporteAsistenciaSesion } from '@/features/reportes/api/asistenciaSesion'
import { obtenerReporteCalificaciones } from '@/features/reportes/api/calificaciones'
import { obtenerReporteAcumuladoNotas } from '@/features/reportes/api/acumuladoNotas'
import { obtenerReporteSituacionAcademica } from '@/features/reportes/api/situacionAcademica'
import type { FiltroAcumuladoNotas, FiltroFechasReporte } from '@/features/reportes/types'
import { hayInclusionAcumulado } from '@/features/reportes/utils/presentacion'
import { clavesConsulta } from '@/shared/api/queryKeys'

function fechas(filtros?: FiltroFechasReporte) {
  return [filtros?.fechaDesde ?? '', filtros?.fechaHasta ?? ''] as const
}

export function useReporteAsistenciaEstudiante(cursoId: number, filtros?: FiltroFechasReporte) {
  const [desde, hasta] = fechas(filtros)
  return useQuery({
    queryKey: clavesConsulta.reporteAsistenciaEstudiante(cursoId, desde, hasta),
    queryFn: () => obtenerReporteAsistenciaEstudiante(cursoId, filtros),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}

export function useReporteAsistenciaSesion(cursoId: number, filtros?: FiltroFechasReporte) {
  const [desde, hasta] = fechas(filtros)
  return useQuery({
    queryKey: clavesConsulta.reporteAsistenciaSesion(cursoId, desde, hasta),
    queryFn: () => obtenerReporteAsistenciaSesion(cursoId, filtros),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}

export function useReporteAsistenciaSemanal(cursoId: number, filtros?: FiltroFechasReporte) {
  const [desde, hasta] = fechas(filtros)
  return useQuery({
    queryKey: clavesConsulta.reporteAsistenciaSemanal(cursoId, desde, hasta),
    queryFn: () => obtenerReporteAsistenciaSemanal(cursoId, filtros),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}

export function useReporteCalificaciones(cursoId: number) {
  return useQuery({
    queryKey: clavesConsulta.reporteCalificaciones(cursoId),
    queryFn: () => obtenerReporteCalificaciones(cursoId),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}

export function useReporteAcumuladoNotas(cursoId: number, filtros: FiltroAcumuladoNotas) {
  return useQuery({
    queryKey: clavesConsulta.reporteAcumuladoNotas(
      cursoId,
      filtros.incluirAcumuladoParcialI,
      filtros.incluirExamenParcialI,
      filtros.incluirAcumuladoParcialII,
      filtros.incluirExamenParcialII,
    ),
    queryFn: () => obtenerReporteAcumuladoNotas(cursoId, filtros),
    enabled: Number.isFinite(cursoId) && cursoId > 0 && hayInclusionAcumulado(filtros),
  })
}

export function useReporteSituacionAcademica(cursoId: number) {
  return useQuery({
    queryKey: clavesConsulta.reporteSituacion(cursoId),
    queryFn: () => obtenerReporteSituacionAcademica(cursoId),
    enabled: Number.isFinite(cursoId) && cursoId > 0,
  })
}
