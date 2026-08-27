import { api } from '@/shared/api/client'
import type { PlanDetalle, PlanDetalleEscritura } from '@/features/estructuraAcademica/types'

export function obtenerAsignaturasDelPlan(idPlan: number) {
  return api.get<PlanDetalle[]>(`/api/planes-estudio/${idPlan}/asignaturas`)
}

export function agregarAsignaturaAlPlan(idPlan: number, cuerpo: PlanDetalleEscritura) {
  return api.post<PlanDetalle>(`/api/planes-estudio/${idPlan}/asignaturas`, cuerpo)
}

export function editarAsignaturaDelPlan(idPlanDetalle: number, cuerpo: PlanDetalleEscritura) {
  return api.put<PlanDetalle>(`/api/planes-estudio-detalle/${idPlanDetalle}`, cuerpo)
}
