import { api } from '@/shared/api/client'
import type { PlanEstudio, PlanEstudioEscritura } from '@/features/estructuraAcademica/types'

export function obtenerPlanesDeCarrera(idCarrera: number) {
  return api.get<PlanEstudio[]>(`/api/carreras/${idCarrera}/planes-estudio`)
}

export function obtenerPlan(id: number) {
  return api.get<PlanEstudio>(`/api/planes-estudio/${id}`)
}

export function crearPlan(idCarrera: number, cuerpo: PlanEstudioEscritura) {
  return api.post<PlanEstudio>(`/api/carreras/${idCarrera}/planes-estudio`, cuerpo)
}

export function editarPlan(id: number, cuerpo: PlanEstudioEscritura) {
  return api.put<PlanEstudio>(`/api/planes-estudio/${id}`, cuerpo)
}
